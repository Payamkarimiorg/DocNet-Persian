import { SearchComponent } from './components/pages/search/search.component';
import { Routes } from '@angular/router';
import { RegisterComponent } from './components/pages/account/register/register.component';
import { LoginComponent } from './components/pages/account/login/login.component';
import { NeedToConfirmComponent } from './components/pages/account/need-to-confirm/need-to-confirm.component';
import { HomeComponent } from './components/pages/home/home.component';
import { AboutUsComponent } from './components/pages/about-us/about-us.component';
import { ForgetPasswordComponent } from './components/pages/account/forget-password/forget-password.component';
import { ResetPasswordComponent } from './components/pages/account/reset-password/reset-password.component';
import { ChangePasswordComponent } from './components/pages/account/change-password/change-password.component';
import { DoctorRegisterComponent } from './components/pages/account/doctor-register/doctor-register.component';
import { ConfirmEmailComponent } from './components/pages/account/confirm-email/confirm-email.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { BlankLayoutComponent } from './layouts/blank-layout/blank-layout.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { NotFoundComponent } from './components/pages/not-found/not-found.component';
import { ContactComponent } from './components/contact/contact.component';
import { AdminDashboardComponent } from './components/pages/Dashboard/admin-dashboard/admin-dashboard.component';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'ai-analytics',
    loadComponent: () => import('./components/pages/ai-analytics/ai-analytics.component').then(m => m.AiAnalyticsComponent),
    title: 'تحلیل هوشمند نوبت‌ها | داک‌نت'
  },
  // blank
  {
    path: '',
    component: BlankLayoutComponent,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        component: HomeComponent,
        title: "خانه | داک‌نت"
      }
      ,
      {
        path: 'about-us',
        component: AboutUsComponent,
        title: "درباره ما | داک‌نت"
      }
      ,
      {
        path: 'contact',
        component: ContactComponent,
        title: "تماس با ما | داک‌نت"
      }
      ,

      {
        path: 'profile',
        children: [
          {
            path: '',
            redirectTo: 'not-found',
            pathMatch: 'full'
          },
          {
            path: 'patient',
            loadComponent: () => import('./components/pages/patient-profile/patient-profile.component').then(m => m.PatientProfileComponent),
            title: "پروفایل بیمار",
            canActivate: [authGuard, roleGuard(['patient'])]
          },
          {
            path: 'doctor',
            loadComponent: () => import('./components/pages/doctor-profile/doctor-profile.component').then(m => m.DoctorProfileComponent),
            title: "پروفایل پزشک",
            canActivate: [authGuard, roleGuard(['doctor'])]
          },
          {
            path: 'doctor/edit',
            loadComponent: () => import('./components/pages/doctor-edit/doctor-edit.component').then(m => m.DoctorEditComponent),
            title: "ویرایش پروفایل",
            canActivate: [authGuard, roleGuard(['doctor'])]
          },
          {
            path: 'doctor/:id',
            loadComponent: () => import('./components/pages/doctor-profile/doctor-profile.component').then(m => m.DoctorProfileComponent),
            title: "پروفایل پزشک",
          }
        ]
      },
      {
        path: 'search/payment-success',
        component: SearchComponent,
        title: "جست‌وجوی پزشک | داک‌نت"
      },
      {
        path: 'search/payment-failed',
        component: SearchComponent,
        title: "جست‌وجوی پزشک | داک‌نت"
      },
      {
        path: 'search',
        component: SearchComponent,
        title: "جست‌وجوی پزشک | داک‌نت"
      },
    ]
  },

  // auth 
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'register',
        component: RegisterComponent,
        title: "ثبت‌نام | داک‌نت"
      },
      {
        path: 'login',
        component: LoginComponent,
        title: "ورود | داک‌نت"
      },
      {
        path: 'forgot-password',
        component: ForgetPasswordComponent,
        title: "بازیابی رمز عبور | داک‌نت"
      },
      {
        path: 'need-to-confirm',
        component: NeedToConfirmComponent,
        title: "تأیید حساب کاربری | داک‌نت"
      },
      {
        path: 'reset-password',
        component: ResetPasswordComponent,
        title: "بازنشانی رمز عبور | داک‌نت"
      },
      {
        path: 'doctor-register',
        loadComponent: () => import('./components/pages/account/doctor-register/doctor-register.component').then(m => m.DoctorRegisterComponent),
        title: "ثبت‌نام پزشک | داک‌نت"
      },
      {
        path: 'confirm-success',
        component: ConfirmEmailComponent,
        title: "تأیید ایمیل | داک‌نت"
      },
      {
        path: 'change-password',
        component: ChangePasswordComponent,
        canActivate: [authGuard],
        title: "تغییر رمز عبور | داک‌نت"
      }
      // add doctor register route
    ]
  },


  // admin layout
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, roleGuard(['admin'])],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: "پنل مدیریت | داک‌نت",
        component: AdminDashboardComponent
      }
    ]
  }
  ,
  {
    path: '**',
    component: NotFoundComponent, title: "صفحه پیدا نشد"
  }
]
