import { Component,HostListener } from '@angular/core';
import { faCoffee } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent {
    title = 'Sms Web';
    faCoffe = faCoffee;
  
   isSolid: boolean = false;
    navbarVisible: boolean = false;
  
  
    ngOnInit(): void{
        this.checkScroll();
    
      }
      @HostListener('window:scroll', [])
      onWindowScroll() {
        this.checkScroll();
      }
      
      private checkScroll() {
        const heroHeight = document.getElementById('hero')?.offsetHeight || 0;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
        this.isSolid = scrollTop > heroHeight; // When scrolling beyond hero section, make header solid
      }
    
      toggleNavbar() {
        this.navbarVisible = !this.navbarVisible;
      }
}
