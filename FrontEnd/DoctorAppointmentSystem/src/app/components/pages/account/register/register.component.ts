import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { FaTextPipe } from '../../../../core/pipes/fa-text.pipe';
import { AccountService } from '../../../../core/services/account.service';
import { Governorate } from '../../../../core/enums/governorate.enum';
import { Register } from '../../../../core/interfaces/register';
import { ValidDate } from '../../../../core/validators/ValidDate';

@Component({
  selector: 'app-register',
  standalone: true,
  providers: [AccountService],
  imports: [CommonModule, ReactiveFormsModule, RouterLink, FaTextPipe],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  currentStep = 1;
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  validationErrors: string[] = [];
  readonly governorateOptions = Object.entries(Governorate)
    .filter(([name, value]) => isNaN(Number(name)) && Number(value) > 0)
    .map(([name, value]) => ({ name, value }));
  readonly maxBirthDate = new Date(Date.now() - 86400000).toLocaleDateString('en-CA');
  private readonly accountFields = ['firstName', 'lastName', 'password', 'confirmPassword'];

  constructor(private fb: FormBuilder, private accountService: AccountService) {
    const namePattern = /^[\p{L}\p{M}\p{N}](?:[\p{L}\p{M}\p{N}_ \u200c-]*[\p{L}\p{M}\p{N}])?$/u;
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(namePattern)]],
      lastName: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(namePattern)]],
      password: ['', [Validators.required, Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)]],
      confirmPassword: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^0[0-9]{10}$/)]],
      governorate: ['', [Validators.required, Validators.min(1), Validators.max(27)]],
      dateOfBirth: ['', [Validators.required, ValidDate()]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: AbstractControl) {
    return form.get('password')?.value === form.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  hasError(field: string, error: string): boolean {
    const control = this.registerForm.get(field);
    return !!control?.touched && control.hasError(error);
  }

  get passwordsMismatch(): boolean {
    return !!this.registerForm.get('confirmPassword')?.touched && this.registerForm.hasError('mismatch');
  }

  private trimNames(): void {
    for (const field of ['firstName', 'lastName']) {
      const control = this.registerForm.get(field)!;
      control.setValue(String(control.value).trim());
    }
  }

  nextStep(): void {
    this.trimNames();
    this.accountFields.forEach(field => this.registerForm.get(field)?.markAsTouched());
    if (this.accountFields.every(field => this.registerForm.get(field)?.valid)
      && !this.registerForm.hasError('mismatch')) {
      this.validationErrors = [];
      this.currentStep = 2;
    }
  }

  prevStep(): void { this.currentStep = 1; }

  onSubmit(): void {
    if (this.isLoading) return;
    if (this.currentStep === 1) { this.nextStep(); return; }
    this.trimNames();
    for (const field of ['email', 'phoneNumber']) {
      const control = this.registerForm.get(field)!;
      control.setValue(String(control.value).trim());
    }
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      if (this.accountFields.some(field => this.registerForm.get(field)?.invalid)
        || this.registerForm.hasError('mismatch')) this.currentStep = 1;
      return;
    }
    const form = this.registerForm.value;
    const request: Register = {
      firstName: form.firstName, lastName: form.lastName, email: form.email,
      password: form.password, phoneNumber: form.phoneNumber,
      governorate: Number(form.governorate), birthDate: form.dateOfBirth
    };
    this.isLoading = true;
    this.validationErrors = [];
    this.accountService.register(request).pipe(finalize(() => this.isLoading = false)).subscribe({
      error: error => {
        if (error.status === 0) {
          this.validationErrors = ['ارتباط با سرور برقرار نشد. دوباره تلاش کنید.'];
          return;
        }
        const body = error.error;
        const errors = body?.Errors ?? body?.errors;
        const messages = Array.isArray(errors) ? errors
          : errors && typeof errors === 'object' ? Object.values(errors).flat() : [];
        this.validationErrors = messages.length ? messages.map(String)
          : [body?.ErrorMessage || body?.message || 'ثبت‌نام انجام نشد. دوباره تلاش کنید.'];
      }
    });
  }

  togglePasswordVisibility(field: 'password' | 'confirmPassword'): void {
    if (field === 'password') this.showPassword = !this.showPassword;
    else this.showConfirmPassword = !this.showConfirmPassword;
  }
}
