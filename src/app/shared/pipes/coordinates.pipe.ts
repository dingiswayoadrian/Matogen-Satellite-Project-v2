import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'coordinates',
  standalone: true
})
export class CoordinatesPipe implements PipeTransform {
  transform(value: number, type: 'lat' | 'lng'): string {
    if (value == null || isNaN(value)) {
      return 'Invalid';
    }

    const absolute = Math.abs(value);
    const degrees = Math.floor(absolute);
    const minutesFloat = (absolute - degrees) * 60;
    const minutes = Math.floor(minutesFloat);
    const seconds = Math.round((minutesFloat - minutes) * 60);

    let direction: string;
    if (type === 'lat') {
      direction = value >= 0 ? 'N' : 'S';
    } else {
      direction = value >= 0 ? 'E' : 'W';
    }

    return `${degrees}° ${minutes}' ${seconds}" ${direction}`;
  }
}
