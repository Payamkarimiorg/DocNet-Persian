import { FaTextPipe } from '../../../../core/pipes/fa-text.pipe';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuItem } from '../../../../core/interfaces/AdminDashboard.interface';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-side-nav',
  imports: [FaTextPipe, CommonModule, RouterModule],
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.css'
})
export class SideNavComponent {
  @Input() activeSection: string = 'overview';
  @Output() sectionChange = new EventEmitter<string>();
  @Input() collapsed: boolean = false;

  @Output() toggleCollapse = new EventEmitter<void>();

  menuItems: MenuItem[] = [
    { id: 'overview', label: "نمای کلی", icon: 'fa-activity' },
    { id: 'appointments', label: "نوبت‌ها", icon: 'fa-calendar' },
    { id: 'doctors', label: "پزشکان", icon: 'fa-user-check' },
    { id: 'speciality', label: "تخصص جدید", icon: 'fa-user-check' }
    // { id: 'patients', label: 'Patients', icon: 'fa-users' },
    // { id: 'revenue', label: 'Revenue', icon: 'fa-dollar-sign' },
    // { id: 'analytics', label: 'Analytics', icon: 'fa-trending-up' }
  ];

  onMenuClick(sectionId: string): void {
    this.sectionChange.emit(sectionId);
  }
  onToggleCollapse() {
    this.toggleCollapse.emit();
  }
}
