import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function ValidDate(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const inputDate = new Date(`${control.value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    if (Number.isNaN(inputDate.getTime())) {
      return { validDate: 'تاریخ تولد معتبر وارد کنید' };
    }

    if (inputDate >= today) {
      return { validDate: "تاریخ تولد باید در گذشته باشد" };
    }

    return null;
  };
}
