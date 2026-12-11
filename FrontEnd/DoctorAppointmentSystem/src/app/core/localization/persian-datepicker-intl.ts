import { Injectable } from '@angular/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

@Injectable()
export class PersianDatepickerIntl extends MatDatepickerIntl {
  override calendarLabel = 'تقویم';
  override openCalendarLabel = 'باز کردن تقویم';
  override closeCalendarLabel = 'بستن تقویم';
  override prevMonthLabel = 'ماه قبل';
  override nextMonthLabel = 'ماه بعد';
  override prevYearLabel = 'سال قبل';
  override nextYearLabel = 'سال بعد';
  override prevMultiYearLabel = 'سال‌های قبل';
  override nextMultiYearLabel = 'سال‌های بعد';
  override switchToMonthViewLabel = 'انتخاب تاریخ';
  override switchToMultiYearViewLabel = 'انتخاب ماه و سال';
}
