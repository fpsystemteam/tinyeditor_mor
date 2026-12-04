import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DescriptionContentService {
  private contentSubject = new BehaviorSubject<string>('');

  content$ = this.contentSubject.asObservable();

  setContent(content: string): void {
    this.contentSubject.next(content);
  }

  getContent(): string {
    return this.contentSubject.getValue();
  }

  getModifiedHtmlContent(): string {
    const content = this.getContent();
    if (content.startsWith('<!DOCTYPE html>')) {
      return content;
    } else {
      return `<!DOCTYPE html>
<html>
<head>
</head>
<body>
  ${content}
</body>
</html>`;
    }
  }

  getModifiedHtmlContentWithoutSpecialCharacters(rawContent: string): string {
    return rawContent.replace(/[\u0591-\u05F4]/g, '');
  }
}
