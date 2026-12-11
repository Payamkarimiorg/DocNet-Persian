import { FaTextPipe } from '../../../../core/pipes/fa-text.pipe';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../../../core/services/account.service';
import { SocialauthService } from '../../../../core/services/socialauth.service';
import { ExternalProvider } from '../../../../core/models/external-provider.model';
import { ExtrenalLoginComponent } from '../../../shared/extrenal-login/extrenal-login.component';
import { AuthResponse } from '../../../../core/interfaces/auth-response';
import Swal from 'sweetalert2';
import { DataManagementService } from '../../../../core/services/data-management.service';

const customEmailPattern = /^[a-zA-Z0-9.]+@[a-zA-Z0-9]+\.com$/;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FaTextPipe, CommonModule, ReactiveFormsModule, RouterLink, ExtrenalLoginComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  validationErrors: string[] = [];
  externalProviders: ExternalProvider[] = [];
  emailNotConfirmed = false;

  constructor(
    private fb: FormBuilder,
    private accountService: AccountService,
    private socialAuthService: SocialauthService,
    private dataService: DataManagementService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(customEmailPattern)]],
      password: ['', Validators.required],
      rememberMe: [false]
    });


  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }



  //   onSubmit(): void {
  //     if (this.loginForm.invalid) return;

  //     this.isLoading = true;
  //     const { email, password, rememberMe } = this.loginForm.value;

  //     console.log('Login attempt:', { email, password, rememberMe });

  //     this.accountService.login(email, password).subscribe({
  //       next: (response) => {
  //         this.storeAuthData(response, rememberMe);
  //         console.log('Login successful:', response);
  //         this.router.navigate(['/home']);
  //       },
  //       error: (httpError) => {

  //         const errorObj = httpError.error;
  //         const errorMessage = errorObj?.ErrorMessage || "Login failed. Please try again.";

  //         console.error('Login error:', httpError);

  //         Swal.fire({
  //           icon: 'warning',
  //           title: 'Login Error',
  //           text: errorMessage,
  //           confirmButtonText: 'OK'
  //         });
  //       }
  //     });
  // }
  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.validationErrors = []; // Clear previous errors
    this.emailNotConfirmed = false; // Reset email confirmation flag

    const { email, password, rememberMe } = this.loginForm.value;

    this.accountService.login(email, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.storeAuthData(response, rememberMe);
        this.router.navigate(['/home']);
      },
      error: (httpError) => {
        this.isLoading = false;
        const errorObj = httpError.error;
        const errorMessage = errorObj?.ErrorMessage || "ورود انجام نشد. دوباره تلاش کنید.";

        Swal.fire({
          icon: 'warning',
          title: "خطای ورود",
          text: errorMessage,
          confirmButtonText: "تأیید",
          color: "#004085",
          confirmButtonColor: "#004085",
        }).then(() => {

          this.loginForm.updateValueAndValidity();
        });
      }
    });
  }
  private storeAuthData(response: AuthResponse, remember: boolean): void {

    localStorage.setItem('userToken', response.token);
    localStorage.setItem('rememberMe', remember.toString());
    localStorage.setItem('userRole', response.role);
    localStorage.setItem('userName', response.displayName);
    this.dataService.isAuthenticated.set(true);
    this.dataService.UserName.set(response.displayName);
    this.dataService.UserRole.set(response.role);
  }

  private handleLoginError(error: any): void {
    // this.isLoading = false;
    this.validationErrors = [error.error?.message || "ورود انجام نشد. دوباره تلاش کنید."];

    if (error.status === 401 && error.error?.requiresConfirmation) {
      this.emailNotConfirmed = true;
    }
  }



  private handleError(message: string): void {
    this.isLoading = false;
    this.validationErrors = [message];
  }
}