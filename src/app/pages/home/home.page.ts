import { Component } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Firestore, collection, addDoc } from '@angular/fire/firestore';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    FormsModule,
    CommonModule
  ],
})
export class HomePage {
  title: string = '';
  description: string = '';
  message: string = '';
  photo: string = '';
  location: { lat: number; lng: number } | null = null;

  constructor(
    private auth: AuthService,
    private router: Router,
    private firestore: Firestore
  ) {}

  async getLocation() {
    try {
      const coordinates = await Geolocation.getCurrentPosition();

      this.location = {
        lat: coordinates.coords.latitude,
        lng: coordinates.coords.longitude
      };
    } catch (error: any) {
      this.message = 'Could not get location';
    }
  }

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      this.photo = image.dataUrl || '';
    } catch (error: any) {
      this.message = 'Could not take photo';
    }
  }

  async saveReport() {
    try {
      const reportsRef = collection(this.firestore, 'reports');

      await addDoc(reportsRef, {
        title: this.title,
        description: this.description,
        location: this.location,
        photo: this.photo,
        createdAt: new Date()
      });

      this.message = 'Report saved successfully!';
      this.title = '';
      this.description = '';
      this.photo = '';
      this.location = null;
    } catch (error: any) {
      this.message = error.message;
    }
  }

  logout() {
    this.auth.logout().then(() => {
      this.router.navigate(['/login']);
    });
  }
}