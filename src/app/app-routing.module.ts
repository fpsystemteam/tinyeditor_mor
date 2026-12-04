import { RouterModule, Routes } from '@angular/router';
import { DescriptionComponent } from './editor/description.component';
import { NgModule } from '@angular/core';

export const routes: Routes = [
  {
    path: '',
    children: [
      {
        // Testowe wywołanie edytora bez API: http://localhost:4200/editor-test
        path: 'editor-test',
        component: DescriptionComponent,
        data: { demo: true },
      },
      {
        path: 'editor/:apiurl/:recordId',
        component: DescriptionComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes), RouterModule],
  exports: [RouterModule],
})
export class AppRoutingModule {}
