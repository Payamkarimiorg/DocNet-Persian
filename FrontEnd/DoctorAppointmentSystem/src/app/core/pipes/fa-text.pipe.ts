import { Pipe, PipeTransform } from '@angular/core';
import { persianText } from '../localization/persian-text';

@Pipe({ name: 'faText', standalone: true, pure: true })
export class FaTextPipe implements PipeTransform {
  transform(value: unknown): string { return persianText(value); }
}
