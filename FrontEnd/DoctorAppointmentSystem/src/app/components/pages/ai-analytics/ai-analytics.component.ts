import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';

type Specialty = 'all' | 'general' | 'heart' | 'skin';
type Question = 'peak' | 'quiet' | 'action';
interface Day { name: string; counts: number[]; total: number; }
interface Slot { day: number; hour: number; count: number; occupancy: number; }

@Component({
  selector: 'app-ai-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ai-analytics.component.html',
  styleUrl: './ai-analytics.component.css'
})
export class AiAnalyticsComponent implements OnDestroy {
  readonly hours = Array.from({ length: 12 }, (_, i) => i + 8);
  readonly dayNames = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه'];
  readonly specialties: { value: Specialty; label: string; capacity: number }[] = [
    { value: 'all', label: 'همه تخصص‌ها', capacity: 20 },
    { value: 'general', label: 'پزشک عمومی', capacity: 10 },
    { value: 'heart', label: 'قلب و عروق', capacity: 6 },
    { value: 'skin', label: 'پوست و مو', capacity: 4 }
  ];
  readonly questions: { value: Question; label: string }[] = [
    { value: 'peak', label: 'چه موقع شلوغ‌تر است؟' },
    { value: 'quiet', label: 'بهترین زمان مراجعه؟' },
    { value: 'action', label: 'چه پیشنهادی داری؟' }
  ];
  specialty: Specialty = 'all';
  nextWeek = false;
  selectedDay = 2;
  selectedHour = 4;
  question: Question = 'peak';
  isAnalyzing = false;
  status = '';
  days: Day[] = [];
  quietOptions: Slot[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private readonly base = [
    [3, 4, 6, 8, 9, 7, 4, 3, 5, 8, 10, 7],
    [2, 3, 5, 7, 8, 6, 3, 2, 4, 7, 8, 5],
    [4, 5, 7, 9, 10, 8, 5, 4, 6, 8, 9, 6],
    [2, 3, 4, 6, 7, 5, 3, 2, 3, 5, 6, 4],
    [3, 4, 6, 8, 9, 7, 4, 3, 5, 7, 8, 5],
    [4, 6, 8, 9, 8, 6, 4, 3, 4, 6, 7, 5]
  ];

  constructor() { this.updateData(); }
  get department() { return this.specialties.find(s => s.value === this.specialty)!; }
  get capacity() { return this.department.capacity; }
  get total() { return this.days.reduce((total, day) => total + day.total, 0); }
  get totalCapacity() { return this.capacity * this.hours.length * this.days.length; }
  get utilization() { return Math.round(this.total / this.totalCapacity * 100); }
  get available() { return this.totalCapacity - this.total; }
  get waitTime() { return Math.round(this.utilization * .25); }
  get activeDay() { return this.days[this.selectedDay]; }
  get selectedCount() { return this.activeDay.counts[this.selectedHour]; }
  get selectedOccupancy() { return this.occupancy(this.selectedCount); }
  get slots(): Slot[] {
    return this.days.flatMap((day, d) => day.counts.map((count, h) => ({ day: d, hour: h, count, occupancy: this.occupancy(count) })));
  }
  get peak(): Slot { return this.slots.reduce((a, b) => b.count > a.count ? b : a); }
  get quiet(): Slot { return this.slots.reduce((a, b) => b.count < a.count ? b : a); }
  get busiestDay() { return this.days.reduce((a, b) => b.total > a.total ? b : a); }
  get answer(): string {
    const peak = this.peak;
    const quiet = this.quiet;
    if (this.question === 'quiet') return `در این سناریو، ${this.dayNames[quiet.day]} ساعت ${this.timeRange(quiet.hour)} با ${this.fa(quiet.occupancy)}٪ ظرفیت پُر، یکی از خلوت‌ترین زمان‌هاست. برای مراجعه‌های منعطف، این بازه را پیشنهاد می‌کنیم.`;
    if (this.question === 'action') return `توزیع نوبت‌ها را متعادل کنید: برای ${this.dayNames[peak.day]} در بازه ${this.timeRange(peak.hour)} پوشش پذیرش بیشتری در نظر بگیرید و نوبت‌های منعطف را به ${this.dayNames[quiet.day]}، ${this.timeRange(quiet.hour)} پیشنهاد دهید.`;
    return `در داده‌های نمایشی، ${this.busiestDay.name} پرتراکم‌ترین روز است. یکی از اوج‌های مراجعه، ${this.dayNames[peak.day]} ساعت ${this.timeRange(peak.hour)} با ${this.fa(peak.count)} نوبت و ${this.fa(peak.occupancy)}٪ اشغال ظرفیت است.`;
  }

  fa(value: number): string { return new Intl.NumberFormat('fa-IR').format(value); }
  time(hour: number): string { return this.fa(hour).padStart(2, '۰') + ':۰۰'; }
  timeRange(index: number): string { return `${this.time(this.hours[index])} تا ${this.time(this.hours[index] + 1)}`; }
  occupancy(count: number): number { return Math.round(count / this.capacity * 100); }
  level(count: number): string {
    const percent = this.occupancy(count);
    return percent >= 90 ? 'very-busy' : percent >= 70 ? 'busy' : percent >= 45 ? 'medium' : 'quiet';
  }
  cellLabel(day: number, hour: number): string {
    return `${this.dayNames[day]}، ${this.timeRange(hour)}، ${this.fa(this.days[day].counts[hour])} نوبت از ${this.fa(this.capacity)} ظرفیت`;
  }
  select(day: number, hour: number): void {
    this.selectedDay = day;
    this.selectedHour = hour;
  }
  selectSuggestion(slot: Slot): void {
    this.select(slot.day, slot.hour);
    this.status = `بازه ${this.dayNames[slot.day]}، ساعت ${this.timeRange(slot.hour)} برای بررسی انتخاب شد.`;
  }
  changeSpecialty(event: Event): void {
    this.specialty = (event.target as HTMLSelectElement).value as Specialty;
    this.updateData();
  }
  changePeriod(next: boolean): void {
    this.nextWeek = next;
    this.updateData();
  }
  updateData(): void {
    this.days = this.base.map((counts, d) => {
      const values = counts.map((count, h) => {
        const demand = this.nextWeek ? Math.min(10, Math.max(1, count + (h >= 8 ? 1 : d === 2 ? -1 : 0))) : count;
        return this.specialty === 'all' ? demand * 2 : this.specialty === 'general' ? demand
          : Math.round(demand * (this.specialty === 'heart' ? .6 : .4));
      });
      return { name: this.dayNames[d], counts: values, total: values.reduce((a, b) => a + b, 0) };
    });
    this.quietOptions = this.days.map((day, d) => day.counts.map((count, h) => ({ day: d, hour: h, count, occupancy: this.occupancy(count) }))
      .reduce((a, b) => b.count < a.count ? b : a)).sort((a, b) => a.count - b.count).slice(0, 3);
    this.status = '';
  }
  reanalyze(): void {
    if (this.isAnalyzing) return;
    this.isAnalyzing = true;
    this.timer = setTimeout(() => {
      this.updateData();
      this.isAnalyzing = false;
      this.status = 'تحلیل نمونه با فیلترهای انتخاب‌شده به‌روزرسانی شد.';
    }, 650);
  }
  ngOnDestroy(): void { if (this.timer) clearTimeout(this.timer); }
}
