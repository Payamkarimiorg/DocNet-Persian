import { FaTextPipe } from '../../../core/pipes/fa-text.pipe';
import { environment } from '../../../core/environments/environment';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Appointment } from '../../../core/interfaces/appoinments.interface';
import Swal from 'sweetalert2';
import { PatientService } from '../../../core/services/patient.service';
import { MatDialog } from '@angular/material/dialog';
import { ReviewDialogComponent } from '../review-dialog/review-dialog.component';
import { NotificationsComponent } from "../notifications/notifications.component";

@Component({
  selector: 'app-patient-appointment',
  imports: [FaTextPipe, CommonModule],
  templateUrl: './patient-appointment.component.html',
  styleUrl: './patient-appointment.component.css'
})
export class PatientAppointmentComponent {
  readonly apiOrigin = environment.apiOrigin;
  acceptedFileTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
  fileErrors: string[] | null = null;
  selectedFiles: File[] = [];
  maxFileSize = 5 * 1024 * 1024;
  @Input() appointment: Appointment | undefined;
  @Output() cancelAppointment = new EventEmitter();
  @Output() addReview = new EventEmitter<Appointment>();
  /**
   *
   */
  constructor(private patientService: PatientService, private matDialog: MatDialog) {
  }
  get isPast() {
    return this.appointment ? new Date(this.appointment.endTime) < new Date() : false;
  }
  onCancel() {
    Swal.fire({
      icon: "error",
      title: "آیا مطمئن هستید؟",
      showCancelButton: true,
      confirmButtonText: "بله",
      denyButtonText: "خیر",
      color: "#004085",
      confirmButtonColor: "#004085",
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.appointment) {
          this.patientService.cancelAppoinment(this.appointment.id).subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: "نوبت با موفقیت لغو شد",
                color: '#004085',
                confirmButtonColor: '#004085'
              });
              this.cancelAppointment.emit();
            },
            error: (error) => {
              let err = '';
              if (error.error?.ErrorMessage) { err += error.error.ErrorMessage }
              if (error.error?.Errors && error.error.Errors.length > 0) { err += `: ${error.error.Errors[0]}, ` }
              Swal.fire({
                icon: 'error',
                title: "لغو نوبت انجام نشد",
                text: `${"هنگام لغو نوبت خطایی رخ داد." + err}`,
                color: '#004085',
                confirmButtonColor: '#004085'
              });
            }
          });
        }
      }
    });
  }
  onAddReview(appointment: Appointment | undefined) {
    this.openDialog();
  }
  openDialog() {
    const dialogRef = this.matDialog.open(ReviewDialogComponent, {
      width: '400px',
      height: '400px',
      panelClass: 'dialog-container',
      data: {
        doctorReservationId: this.appointment?.doctorReservationID,
        doctorName: this.appointment?.doctor,
      }
    });
    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.patientService.addReview(result).subscribe({
            next: () =>
              Swal.fire({
                icon: 'success',
                title: "نظر با موفقیت ثبت شد",
                color: '#004085',
                confirmButtonColor: '#004085'
              }),
            error: (error) => {
              console.error('Error adding review:', error);
              let err = '';
              if (error.error?.ErrorMessage) { err += error.error.ErrorMessage }
              if (error.error?.Errors && error.error.Errors.length > 0) { err += `: ${error.error.Errors[0]}, ` }
              Swal.fire({
                icon: 'error',
                title: "ثبت نظر انجام نشد",
                text: `${"هنگام ثبت نظر خطایی رخ داد." + err}`,
                color: '#004085',
                confirmButtonColor: '#004085'
              });
            }
          });
        }
      },
      error: (error) => {
        console.error('Error adding review:', error);
        let err = '';
        if (error.error?.ErrorMessage) { err += error.error.ErrorMessage }
        if (error.error?.Errors && error.error.Errors.length > 0) { err += `: ${error.error.Errors[0]}, ` }
        Swal.fire({
          icon: 'error',
          title: "ثبت نظر انجام نشد",
          text: `${"هنگام ثبت نظر خطایی رخ داد." + err}`,
          color: '#004085',
          confirmButtonColor: '#004085'
        });
      }
    });
  }
  documentCounter(documents: string | undefined): number {
    if (!documents) return 0;
    return documents.split('||').length;
  }
  onFileSelected(event: Event) {
    this.fileErrors = null;
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      if (files.length > 3) {
        this.fileErrors = ["حداکثر ۳ فایل می‌توانید بارگذاری کنید."];
        return;
      }
      const invalidFiles = files.filter(file => !this.acceptedFileTypes.includes(file.type) || file.size > this.maxFileSize);
      if (invalidFiles.length > 0) {
        this.fileErrors = invalidFiles.map(file => {
          let error = `نوع یا حجم فایل ${file.name} مجاز نیست؛ حداکثر حجم ۵ مگابایت است.`;
          if (!this.acceptedFileTypes.includes(file.type)) {
            error += `نوع فایل‌های مجاز: ${this.acceptedFileTypes.join(', ')}.`;
          }
          return error;
        });
        return;
      }
      this.selectedFiles = files;
      input.value = '';
    } else {
      this.fileErrors = ["فایلی انتخاب نشده است."];
    }
    if (this.selectedFiles.length > 0) {
      const formData = new FormData();
      for (let i = 0; i < this.selectedFiles.length; i++) {
        formData.append('document', this.selectedFiles[i], this.selectedFiles[i].name);
      }
      if (this.appointment) {
        this.patientService.addFilesToAppointment(this.appointment.id, formData).subscribe({
          next: (response) => {
            Swal.fire({
              icon: 'success',
              title: "فایل‌ها با موفقیت اضافه شدند",
              color: '#004085',
              confirmButtonColor: '#004085'
            });
            this.selectedFiles = [];
            this.cancelAppointment.emit();
          },
          error: (error) => {
            console.error('Error adding files:', error);
            let err = '';
            if (error.error?.ErrorMessage) { err += error.error.ErrorMessage }
            if (error.error?.Errors && error.error.Errors.length > 0) { err += `: ${error.error.Errors[0]}, ` }
            Swal.fire({
              icon: 'error',
              title: "افزودن فایل‌ها انجام نشد",
              text: `${"هنگام افزودن فایل‌ها خطایی رخ داد." + err}`,
              color: '#004085',
              confirmButtonColor: '#004085'
            });
          }
        });
      }
    }
  }
  getPath(str: any): string {
    return str?.prescriptionUrl.split('.')[1] === 'pdf' ? 'documents' : 'images';
  }
  onDeleteDocument(appointmentId: number | undefined, documentName: string) {
    if (appointmentId) {
      this.patientService.deleteFileFromAppointment(appointmentId, documentName).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: "مدرک با موفقیت حذف شد",
            color: '#004085',
            confirmButtonColor: '#004085'
          });
          if (this.appointment?.documentUrls)
            this.appointment.documentUrls = this.appointment?.documentUrls?.split('||').filter(url => url !== documentName).join('||')
        }
      })
    }
  }
}
