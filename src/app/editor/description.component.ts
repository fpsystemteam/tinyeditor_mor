import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, NgZone, OnInit, inject } from '@angular/core';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { DescriptionContentService } from './descriptionContent.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Buffer } from 'buffer';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  SymbolItem,
  getBlockListItems,
  getGroupListItems,
  getGroupOfBlock,
  getSymbolItems,
  searchSymbols,
  setCharNames,
} from './unicode-blocks';

const DEMO_CONTENT = `<h1>Edytor – tryb testowy</h1>
<p>To jest <strong>przykładowa treść</strong> do podglądu edytora. Zapis nie trafia do API – po kliknięciu <em>Zapisz</em> HTML pojawi się w konsoli przeglądarki.</p>
<h2>Lista</h2>
<ul><li>pierwszy element</li><li>drugi element</li></ul>
<h2>Tabela</h2>
<table style="border-collapse: collapse; width: 100%;" border="1">
<tbody><tr><th>Kolumna A</th><th>Kolumna B</th></tr><tr><td>1</td><td>2</td></tr></tbody>
</table>
<h2>Znaki specjalne</h2>
<p>Hebrajski: שלום · Cyrylica: Привет · Łacina: ĀāĒēĪī · Matematyka: ∑ ∞ ≠ ≤</p>`;

@Component({
  selector: 'app-special-description',
  standalone: true,
  templateUrl: './description.component.html',
  styleUrls: ['./description.component.scss'],
  imports: [
    EditorComponent,
    CommonModule,
    FormsModule,
    MatButtonModule,
    HttpClientModule,
  ],
})
export class DescriptionComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  private ngZone = inject(NgZone);
  loadDescData: boolean = true;
  hasUnsavedChanges: boolean = false;
  private savedContent: string | null = null;
  editorContent: string = '';
  private editorInstance: any;
  recordId: string | null = '';
  blobId: string | null = '';
  descriptionId: string | null = '';
  apiUrlBase64: string = '';
  apiUrl: string = '';

  editorConfig: EditorComponent['init'] = {
    base_url: '/assets/tinymce',
    suffix: '.min',
    language: 'pl',
    height: '75vh',
    // Wszystkie bezpłatne wtyczki TinyMCE poza: autoresize (gryzie się ze
    // stałą wysokością), save (jest własny przycisk Zapisz), autosave
    // (zamiast szkiców jest informacja o niezapisanych zmianach) i importcss.
    plugins:
      'accordion advlist anchor autolink charmap code codesample directionality emoticons fullscreen help image insertdatetime link lists media nonbreaking pagebreak preview quickbars searchreplace table visualblocks visualchars wordcount',
    menubar: 'file edit view insert format tools table help',
    // Menu „Wstaw”: zamiast wbudowanego „Znak specjalny” jest okno „Symbole”.
    menu: {
      insert: {
        title: 'Insert',
        items:
          'image link media codesample inserttable accordion | symbols emoticons hr | pagebreak nonbreaking anchor | insertdatetime',
      },
    },
    promotion: false,
    toolbar_mode: 'wrap',
    toolbar: [
      'saveButton | undo redo | blocks styles | fontfamily fontsize lineheight | bold italic underline strikethrough | forecolor backcolor | superscript subscript | removeformat',
      'alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | ltr rtl | blockquote hr pagebreak nonbreaking | link anchor image media table accordion codesample | symbols emoticons insertdatetime | searchreplace | code preview fullscreen',
    ],
    block_formats:
      'Akapit=p; Nagłówek 1=h1; Nagłówek 2=h2; Nagłówek 3=h3; Nagłówek 4=h4; Nagłówek 5=h5; Nagłówek 6=h6; Tekst preformatowany=pre; Blok (div)=div; Adres=address',
    font_family_formats:
      'Arial=arial,helvetica,sans-serif; Calibri=calibri,carlito,sans-serif; Cambria=cambria,caladea,serif; Courier New=courier new,courier,monospace; Georgia=georgia,palatino,serif; Tahoma=tahoma,arial,helvetica,sans-serif; Times New Roman=times new roman,times,serif; Trebuchet MS=trebuchet ms,geneva,sans-serif; Verdana=verdana,geneva,sans-serif',
    font_size_formats: '8pt 9pt 10pt 11pt 12pt 14pt 16pt 18pt 20pt 24pt 28pt 36pt 48pt',
    line_height_formats: '1 1.15 1.5 2 2.5 3',
    advlist_bullet_styles: 'default,circle,disc,square',
    advlist_number_styles:
      'default,lower-alpha,upper-alpha,lower-roman,upper-roman,lower-greek',
    insertdatetime_formats: ['%d.%m.%Y', '%H:%M', '%d.%m.%Y %H:%M'],
    quickbars_selection_toolbar:
      'bold italic underline | forecolor backcolor | quicklink h2 h3 blockquote',
    quickbars_insert_toolbar: false,
    image_advtab: true,
    image_caption: true,
    image_title: true,
    // Obrazy z dysku są osadzane w treści jako base64 (brak endpointu uploadu).
    file_picker_types: 'image',
    file_picker_callback: (callback) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) {
          return;
        }
        const reader = new FileReader();
        reader.addEventListener('load', () => {
          callback(reader.result as string, { title: file.name });
        });
        reader.readAsDataURL(file);
      });
      input.click();
    },
    link_default_target: '_blank',
    table_default_styles: { 'border-collapse': 'collapse', width: '100%' },
    browser_spellcheck: true,
    setup: (editor) => {
      editor.on('init', () => {
        this.editorInstance = editor;

        // Nazwy znaków z wtyczki charmap trafiają do podpowiedzi i wyszukiwarki
        // okna „Symbole” (sama wtyczka zostaje dla autouzupełniania po „:”).
        const charMap: { characters: [number, string][] }[] =
          (editor.plugins as any)['charmap']?.getCharMap?.() ?? [];
        setCharNames(
          new Map(charMap.flatMap((category) => category.characters))
        );

        if (this.editorContent) {
          editor.setContent(this.editorContent);
        }
        this.markContentSaved();
      });

      // TinyMCE wywołuje 'dirty' przy pierwszej zmianie po setDirty(false).
      // Zdarzenia edytora idą poza strefą Angulara – stąd ngZone.run.
      editor.on('dirty', () => {
        if (editor.getContent() === this.savedContent) {
          // Programowe ustawienie tej samej treści to nie zmiana użytkownika.
          editor.setDirty(false);
          return;
        }
        this.ngZone.run(() => (this.hasUnsavedChanges = true));
      });

      type SymbolDialogData = {
        query: string;
        group: string;
        block: string;
        results: SymbolItem[];
      };

      // Dwie płaskie listy (kategoria + zestaw) zamiast jednej z podmenu:
      // podmenu rozwijało się w bok i było ucinane w wąskim iframe.
      const symbolDialogSpec = (
        block: string
      ): Parameters<typeof editor.windowManager.open<SymbolDialogData>>[0] => {
        const group = getGroupOfBlock(block);
        return {
          title: 'Symbole',
          size: 'normal',
          body: {
            type: 'panel',
            items: [
              {
                type: 'input',
                name: 'query',
                label: 'Szukaj',
                placeholder: 'Znak, kod (np. U+00A9) lub nazwa angielska (np. copyright)',
              },
              {
                type: 'grid',
                columns: 2,
                items: [
                  {
                    type: 'listbox',
                    name: 'group',
                    label: 'Kategoria',
                    items: getGroupListItems(),
                  },
                  {
                    type: 'listbox',
                    name: 'block',
                    label: 'Zestaw znaków',
                    items: getBlockListItems(group),
                  },
                ],
              },
              {
                type: 'collection',
                name: 'results',
              },
            ],
          },
          initialData: {
            query: '',
            group,
            block,
            results: getSymbolItems(block),
          },
          buttons: [
            {
              type: 'cancel',
              text: 'Zamknij',
            },
          ],
          onChange: (api, details) => {
            const data = api.getData();
            if (details.name === 'query') {
              api.setData({
                results: data.query.trim()
                  ? searchSymbols(data.query)
                  : getSymbolItems(data.block),
              });
            } else if (details.name === 'group') {
              // Lista zestawów zależy od kategorii – okno jest przebudowywane.
              const firstBlock = getBlockListItems(data.group)[0].value;
              api.redial(symbolDialogSpec(firstBlock));
              api.focus('block');
            } else if (details.name === 'block') {
              api.setData({ query: '', results: getSymbolItems(data.block) });
            }
          },
          // Okno zostaje otwarte, żeby można było wstawić kilka znaków pod rząd.
          onAction: (api, details) => {
            if (details.name === 'results') {
              editor.insertContent(editor.dom.encode(details.value));
            }
          },
        };
      };

      const openSymbolDialog = (initialBlock: string = 'common-math') => {
        editor.windowManager.open(symbolDialogSpec(initialBlock));
      };

      editor.ui.registry.addButton('saveButton', {
        text: 'Zapisz',
        icon: 'save',
        onAction: () => {
          this.saveHtmlContent();
        },
      });

      // Własna ikona odróżniająca „Symbole” (alfabety i zestawy Unicode)
      // od wbudowanej mapy znaków specjalnych (ikona Ω).
      editor.ui.registry.addIcon(
        'unicode-sets',
        '<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
          '<text x="1" y="17" font-family="Georgia, Times New Roman, serif" font-size="14" font-style="italic">α</text>' +
          '<text x="11" y="17" font-family="Georgia, Times New Roman, serif" font-size="14">∑</text>' +
          '</svg>'
      );

      editor.ui.registry.addMenuItem('symbols', {
        text: 'Symbole',
        icon: 'unicode-sets',
        onAction: () => openSymbolDialog(),
      });

      editor.ui.registry.addButton('symbols', {
        text: 'Symbole',
        icon: 'unicode-sets',
        tooltip: 'Wstaw znak specjalny',
        onAction: () => openSymbolDialog(),
      });
    },
  };

  constructor(
    private _http: HttpClient,
    private _descriptionContentSvc: DescriptionContentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  /** Tryb testowy (trasa /editor-test): bez API, przykładowa treść. */
  demoMode = false;

  ngOnInit() {
    this.demoMode = !!this.route.snapshot.data['demo'];
    if (this.demoMode) {
      this.editorContent = DEMO_CONTENT;
      this._descriptionContentSvc.setContent(this.editorContent);
      this.loadDescData = false;
      return;
    }

    this.apiUrlBase64 = this.route.snapshot.paramMap.get('apiurl') || '';
    this.route.queryParams.subscribe((params) => {
      this.apiUrl = Buffer.from(this.apiUrlBase64, 'base64').toString('utf-8');
      this.recordId = this.route.snapshot.paramMap.get('recordId');
      const descUrl = `${this.apiUrl}/prc/json/get_desc_or_id/m_object/'${this.recordId}'`;

      this._http.get(descUrl, { responseType: 'text' }).subscribe({
        next: (textOrIdResponse: string) => {
          if (textOrIdResponse) {
            const textOrIdValue = JSON.parse(textOrIdResponse);
            const textOrIdJson = textOrIdValue[0].JSON;

            if (textOrIdJson.startsWith('BLOB_')) {
              this.blobId = textOrIdJson.substring(5);
              this.loadHtmlContent();
            } else {
              this.editorContent = textOrIdJson;
              this._descriptionContentSvc.setContent(this.editorContent);

              if (this.editorInstance) {
                this.editorInstance.setContent(this.editorContent);
                this.markContentSaved();
              }
            }
            this.loadDescData = false;
          }
        },
        error: (err: any) => {
          console.error('Błąd podczas pobierania pliku HTML', err);
          this.loadDescData = false;
        },
      });
    });
  }

  loadHtmlContent(): void {
    const fileUrl = `${this.apiUrl}/prc/getFileById/${this.blobId}`;

    this._http.get(fileUrl, { responseType: 'text' }).subscribe({
      next: (htmlContent: string) => {
        if (htmlContent) {
          this.editorContent = htmlContent;

          this._descriptionContentSvc.setContent(this.editorContent);

          if (this.editorInstance) {
            this.editorInstance.setContent(htmlContent);
            this.markContentSaved();
          }
        }
        this.loadDescData = false;
      },
      error: (err: any) => {
        console.error('Błąd podczas pobierania pliku HTML', err);
        this.loadDescData = false;
      },
    });
  }

  loadStringContent(): void {
    const fileUrl = `${this.apiUrl}/prc/json/field_content/m_object/'${this.descriptionId}'`;

    this._http.get(fileUrl, { responseType: 'text' }).subscribe({
      next: (fieldContent: string) => {
        if (fieldContent) {
          const jsonContent = JSON.parse(fieldContent);
          this.editorContent = jsonContent[0].JSON;
          this._descriptionContentSvc.setContent(this.editorContent);

          if (this.editorInstance) {
            this.editorInstance.setContent(this.editorContent);
            this.markContentSaved();
          }
        }
        this.loadDescData = false;
      },
      error: (err: any) => {
        console.error('Błąd podczas pobierania pliku HTML', err);
        this.loadDescData = false;
      },
    });
  }

  saveHtmlContent(): void {
    if (this.demoMode) {
      this.editorContent = this.editorInstance.getContent();
      this._descriptionContentSvc.setContent(this.editorContent);
      console.log(
        '[editor-test] Treść do zapisu:',
        this._descriptionContentSvc.getModifiedHtmlContent()
      );
      this.markContentSaved();
      this._snackBar.open('Tryb testowy – treść wypisana w konsoli', 'OK', {
        duration: 2000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return;
    }

    const fileUrl = `${this.apiUrl}/mapi/v1/objects/${this.recordId}/saveDescriptionFileById`;
    this.editorContent = this.editorInstance.getContent();
    this._descriptionContentSvc.setContent(this.editorContent);

    const rawContent = this._descriptionContentSvc.getModifiedHtmlContent();

    // Informacja znika po każdym kliknięciu Zapisz; wraca, jeśli zapis się nie
    // powiedzie albo użytkownik edytuje dalej w trakcie zapisu.
    this.markContentSaved();

    this._http
      .post<{ descFileUuid: string }>(fileUrl, {
        content: rawContent,
        filteredContent:
          this._descriptionContentSvc.getModifiedHtmlContentWithoutSpecialCharacters(
            rawContent
          ),
      })
      .subscribe({
        next: (response) => {
          this._snackBar.open('Tekst został pomyślnie zapisany', 'OK', {
            duration: 2000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
        error: (err) => {
          console.error('Błąd podczas zapisywania pliku HTML', err);
          // Zapis się nie udał – treść nie jest już punktem odniesienia.
          this.savedContent = null;
          this.editorInstance.setDirty(true);
          this.hasUnsavedChanges = true;
        },
      });
  }

  /** Bieżąca treść edytora staje się punktem odniesienia „zapisane”. */
  private markContentSaved(): void {
    if (!this.editorInstance) {
      return;
    }
    this.savedContent = this.editorInstance.getContent();
    this.editorInstance.setDirty(false);
    this.ngZone.run(() => (this.hasUnsavedChanges = false));
  }
}
