import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-content',
  styleUrl: './content.css',
  templateUrl: './content.html'
})
export class Content {
  content = input<string | null>(null);
}
