import { Component, computed, input, signal } from '@angular/core';

type ImageMode = 'card' | 'detail' | 'thumbnail' | 'mini';

@Component({
  selector: 'app-product-image',
  standalone: true,
  template: `
    <div class="image-art" [class]="modeClass()" [class.has-photo]="hasImage()" [class.art-phone]="isPhone()" [class.art-laptop]="isLaptop()" [class.art-audio]="isAudio()" [class.art-home]="isHome()" [class.art-camera]="isCamera()">
      @if (hasImage()) {
        <img [src]="source()" [alt]="name()" loading="lazy" decoding="async" (error)="markFailed($event)">
      } @else {
        <span class="fallback-icon material-symbols-rounded">{{ icon() }}</span>
        @if (mode() === 'card' || mode() === 'detail') {
          <span class="fallback-orbit orbit-one"></span><span class="fallback-orbit orbit-two"></span>
        }
      }
    </div>
  `,
  styles: [`
    :host{display:block;width:100%;height:100%;min-width:0}
    .image-art{position:relative;display:grid;place-items:center;width:100%;height:100%;overflow:hidden;background:linear-gradient(135deg,#dbeafe,#e0e7ff)}
    .image-art.art-phone{background:linear-gradient(135deg,#c7d2fe,#fbcfe8)}.image-art.art-laptop{background:linear-gradient(135deg,#bae6fd,#ddd6fe)}.image-art.art-audio{background:linear-gradient(135deg,#fde68a,#fecdd3)}.image-art.art-home{background:linear-gradient(135deg,#bbf7d0,#a5f3fc)}.image-art.art-camera{background:linear-gradient(135deg,#fed7aa,#e9d5ff)}
    .image-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .45s cubic-bezier(.2,.8,.2,1);z-index:1}
    :host-context(.product-card:hover) .image-art img{transform:scale(1.055)}
    .image-art.mode-detail img{object-fit:cover}
    .fallback-icon{z-index:1;display:grid;place-items:center;width:110px;height:110px;border:6px solid #ffffffa8;border-radius:34px;background:#ffffff80;color:#4338ca;font-size:62px;box-shadow:0 22px 40px #3730a31c}
    .art-phone .fallback-icon{color:#7c3aed}.art-laptop .fallback-icon{color:#0284c7}.art-audio .fallback-icon{color:#ea580c}.art-home .fallback-icon{color:#059669}.art-camera .fallback-icon{color:#db2777}
    .fallback-orbit{position:absolute;width:210px;height:210px;border:1px solid #ffffff80;border-radius:50%}.orbit-one{transform:rotate(40deg) scaleX(1.5)}.orbit-two{transform:rotate(-40deg) scaleX(1.5)}
    .mode-detail .fallback-icon{width:210px;height:210px;border-width:12px;border-radius:58px;font-size:125px;box-shadow:0 30px 60px #3730a322}
    .mode-detail .fallback-orbit{width:380px;height:380px;box-shadow:0 0 0 40px #ffffff18,0 0 0 80px #ffffff14}
    .mode-thumbnail .fallback-icon{width:42px;height:42px;border-width:3px;border-radius:13px;font-size:24px;box-shadow:none}
    .mode-mini .fallback-icon{width:34px;height:34px;border:0;border-radius:10px;font-size:18px;box-shadow:none}
    @media(max-width:760px){.mode-detail .fallback-icon{width:165px;height:165px;font-size:95px}}
  `]
})
export class ProductImageComponent {
  readonly imageUrl = input<string | null | undefined>();
  readonly name = input('Product image');
  readonly category = input('');
  readonly mode = input<ImageMode>('card');
  private readonly failedImageUrls = signal<Set<string>>(new Set());
  readonly source = computed(() => this.imageUrl()?.trim() ?? '');
  readonly hasImage = computed(() => !!this.source() && !this.failedImageUrls().has(this.source()));
  readonly modeClass = () => `mode-${this.mode()}`;

  readonly isPhone = () => /phone|mobile|tablet/i.test(this.category());
  readonly isLaptop = () => /laptop|computer|monitor|tv|gaming/i.test(this.category());
  readonly isAudio = () => /audio|headphone|speaker|earbud/i.test(this.category());
  readonly isHome = () => /home|appliance|kitchen|watch/i.test(this.category());
  readonly isCamera = () => /camera|photo/i.test(this.category());

  icon(): string {
    const category = this.category().toLowerCase();
    const name = this.name().toLowerCase();
    const value = `${category} ${name}`;
    if (/phone|mobile/.test(value)) return 'smartphone';
    if (/tablet/.test(value)) return 'tablet_mac';
    if (/laptop|computer/.test(value)) return 'laptop_mac';
    if (/tv|monitor|gaming/.test(value)) return 'desktop_windows';
    if (/audio|headphone|speaker|earbud/.test(value)) return 'headphones';
    if (/camera|photo/.test(value)) return 'photo_camera';
    if (/watch/.test(value)) return 'watch';
    if (/home|appliance|kitchen/.test(value)) return 'blender';
    return 'devices';
  }

  markFailed(event: Event): void {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const failed = new Set(this.failedImageUrls());
    failed.add(image.currentSrc || image.src);
    failed.add(this.source());
    this.failedImageUrls.set(failed);
  }
}
