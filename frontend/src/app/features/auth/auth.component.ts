import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="brand-panel">
        <a class="brand auth-brand" routerLink="/"><span class="brand-mark"><span class="material-symbols-rounded">grid_view</span></span><span>gadget<span>grid</span><small>TECH, REIMAGINED</small></span></a>
        <div class="brand-message">
          <div class="auth-orbit"><span class="material-symbols-rounded">devices</span><i></i><b></b></div>
          <span class="auth-eyebrow">A BETTER KIND OF TECH STORE</span>
          <h1>Make room<br>for <em>what’s next.</em></h1>
          <p>Find thoughtful tech, discover new favorites, and get more out of every day.</p>
        </div>
        <div class="panel-footer"><span>Curated for curious minds.</span><span>01 — 03</span></div>
        <span class="panel-blur blur-one"></span><span class="panel-blur blur-two"></span>
      </section>
      <section class="form-panel">
        <a routerLink="/" class="mobile-brand">← Back to GadgetGrid</a>
        <div class="form-card">
          <div class="form-icon"><span class="material-symbols-rounded">{{ isRegister() ? 'person_add' : 'waving_hand' }}</span></div>
          <span class="form-eyebrow">{{ isRegister() ? 'YOUR NEXT FAVORITE THING' : 'WELCOME BACK' }}</span>
          <h2>{{ isRegister() ? 'Create your account' : 'Good to see you again.' }}</h2>
          <p class="form-subtitle">{{ isRegister() ? 'Join the grid and make tech shopping feel easy.' : 'Sign in to pick up right where you left off.' }}</p>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            @if (isRegister()) {
              <label class="field-label">Your name
                <span class="field-wrap"><span class="material-symbols-rounded">person</span><input formControlName="username" autocomplete="name" placeholder="How should we call you?"></span>
              </label>
            }
            <label class="field-label">Email address
              <span class="field-wrap"><span class="material-symbols-rounded">mail</span><input formControlName="email" type="email" autocomplete="email" placeholder="you@example.com"></span>
            </label>
            <label class="field-label">Password
              <span class="field-wrap"><span class="material-symbols-rounded">lock</span><input formControlName="password" [type]="showPassword() ? 'text' : 'password'" [autocomplete]="isRegister() ? 'new-password' : 'current-password'" placeholder="At least 8 characters"><button class="password-toggle" type="button" (click)="showPassword.update(value => !value)" [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"><span class="material-symbols-rounded">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span></button></span>
            </label>
            @if (form.controls.email.touched && form.controls.email.invalid) { <p class="validation">Enter a valid email address.</p> }
            @if (form.controls.password.touched && form.controls.password.invalid) { <p class="validation">Password must be at least 8 characters.</p> }
            @if (errorMessage()) { <div class="form-error"><span class="material-symbols-rounded">error</span>{{ errorMessage() }}</div> }
            <button type="submit" class="submit-btn" [disabled]="loading() || form.invalid">
              @if (loading()) { <span class="spinner"></span> } @else { {{ isRegister() ? 'Create my account' : 'Sign in to GadgetGrid' }} <span class="material-symbols-rounded">arrow_forward</span> }
            </button>
          </form>
          <p class="switch-mode">{{ isRegister() ? 'Already part of the grid?' : 'New to GadgetGrid?' }} <a [routerLink]="isRegister() ? '/login' : '/register'">{{ isRegister() ? 'Sign in' : 'Create an account' }}</a></p>
          <div class="secure-note"><span class="material-symbols-rounded">verified_user</span> Your information is encrypted and secure</div>
        </div>
        <span class="form-copyright">© 2025 GadgetGrid · Built for better everyday tech</span>
      </section>
    </main>
  `,
  styles: [`
    .auth-page{min-height:100vh;display:grid;grid-template-columns:1fr 1fr;background:white}.brand-panel{position:relative;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;padding:38px 8%;color:white;background:linear-gradient(145deg,#3730a3,#5b35d5 52%,#7c3aed)}.brand-panel:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 75% 22%,#22d3ee58,transparent 36%),radial-gradient(ellipse at 20% 85%,#a78bfa70,transparent 36%)}.auth-brand,.brand-message,.panel-footer{position:relative;z-index:2}.auth-brand{font-size:20px}.auth-brand .brand-mark{background:#ffffff24}.brand-message{max-width:500px;align-self:center;margin-top:-30px}.auth-eyebrow{display:block;color:#a5f3fc;font-size:9px;letter-spacing:1.6px;font-weight:800}.brand-message h1{margin:16px 0;font-size:clamp(50px,6.6vw,78px);line-height:1;letter-spacing:-4px}.brand-message h1 em{font-style:normal;color:#a5f3fc}.brand-message p{max-width:360px;color:#e0e7ff;font-size:14px;line-height:1.8}.auth-orbit{position:relative;display:grid;place-items:center;width:155px;height:155px;margin-bottom:26px;border:1px solid #ffffff36;border-radius:50%;background:#ffffff0b}.auth-orbit:before,.auth-orbit:after{content:"";position:absolute;border:1px solid #ffffff2a;border-radius:50%}.auth-orbit:before{inset:16px}.auth-orbit:after{inset:-15px}.auth-orbit>span{display:grid;place-items:center;width:84px;height:84px;border-radius:27px;background:linear-gradient(140deg,#67e8f9,#a78bfa);color:#3730a3;font-size:47px;box-shadow:0 15px 40px #0f172a40;animation:float 3s ease-in-out infinite}.auth-orbit i,.auth-orbit b{position:absolute;width:9px;height:9px;border-radius:50%;background:#67e8f9}.auth-orbit i{right:1px;top:24px}.auth-orbit b{left:10px;bottom:15px;background:#fda4af}.panel-footer{display:flex;justify-content:space-between;color:#c7d2fe;font-size:10px}.panel-blur{position:absolute;width:220px;height:220px;border-radius:50%;filter:blur(70px);opacity:.2}.blur-one{right:-70px;bottom:15px;background:#22d3ee}.blur-two{top:14%;left:-90px;background:#c084fc}
    .form-panel{position:relative;display:grid;place-items:center;padding:50px 35px;background:#fbfcff}.form-card{width:min(410px,100%)}.form-icon{display:grid;place-items:center;width:47px;height:47px;margin-bottom:23px;border-radius:15px;background:#eef2ff;color:#4f46e5}.form-icon span{font-size:24px}.form-eyebrow{color:#818cf8;font-size:9px;letter-spacing:1.55px;font-weight:850}.form-card h2{margin:9px 0 7px;font-size:28px;letter-spacing:-1.2px}.form-subtitle{margin:0 0 27px;color:#94a3b8;font-size:12px;line-height:1.65}.field-label{display:block;margin-bottom:16px;color:#334155;font-size:11px;font-weight:750}.field-wrap{display:flex;align-items:center;gap:10px;margin-top:8px;padding:0 12px;border:1px solid #e2e8f0;border-radius:11px;background:white;transition:.2s}.field-wrap:focus-within{border-color:#818cf8;box-shadow:0 0 0 3px #6366f11a}.field-wrap>span{color:#94a3b8;font-size:19px}.field-wrap input{width:100%;height:45px;border:0;outline:0;background:transparent;color:#0f172a;font-size:12px}.field-wrap input::placeholder{color:#cbd5e1}.password-toggle{display:grid;place-items:center;padding:4px;border:0;background:transparent;color:#94a3b8;cursor:pointer}.password-toggle span{font-size:19px}.validation{margin:-10px 0 10px;color:#e11d48;font-size:10px}.form-error{display:flex;align-items:flex-start;gap:8px;margin:6px 0 13px;padding:11px;border-radius:10px;background:#fff1f2;color:#be123c;font-size:11px;line-height:1.5}.form-error span{font-size:17px}.submit-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:48px;margin-top:7px;border:0;border-radius:12px;background:linear-gradient(100deg,#4f46e5,#7c3aed);color:white;font-size:12px;font-weight:800;box-shadow:0 8px 18px #4f46e52b;cursor:pointer}.submit-btn:disabled{opacity:.55;cursor:not-allowed}.submit-btn .material-symbols-rounded{font-size:17px}.switch-mode{margin:20px 0;text-align:center;color:#64748b;font-size:11px}.switch-mode a{color:#4f46e5;font-weight:800}.secure-note{display:flex;align-items:center;justify-content:center;gap:6px;padding-top:17px;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:9px}.secure-note span{font-size:15px;color:#10b981}.form-copyright{position:absolute;bottom:20px;color:#cbd5e1;font-size:9px}.mobile-brand{display:none}
    @media(max-width:760px){.auth-page{grid-template-columns:1fr}.brand-panel{display:none}.form-panel{min-height:100vh;padding:64px 24px}.mobile-brand{display:block;position:absolute;top:23px;left:24px;color:#6366f1;font-size:11px;font-weight:750}.form-copyright{bottom:15px}.form-card h2{font-size:25px}}
  `]
})
export class AuthComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  readonly isRegister = signal(this.route.snapshot.data['mode'] === 'register');
  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal('');
  readonly form = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]]
  });

  constructor() {
    this.route.data.subscribe(data => {
      this.isRegister.set(data['mode'] === 'register');
      if (this.isRegister()) this.form.controls.username.enable();
      else this.form.controls.username.disable();
      this.errorMessage.set('');
      this.form.reset();
    });
  }

  submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const { username, email, password } = this.form.getRawValue();
    if (this.isRegister()) {
      this.auth.register({ username, email, password }).subscribe({
        next: () => { this.loading.set(false); this.toast.success('Account created. You can sign in now.'); void this.router.navigateByUrl('/login'); },
        error: error => { this.loading.set(false); this.errorMessage.set(this.errorText(error, 'Could not create your account')); }
      });
      return;
    }
    this.auth.login({ email, password }).subscribe({
      next: user => {
        this.loading.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
          ? returnUrl
          : user.role === 'ADMIN' ? '/admin' : '/';
        void this.router.navigateByUrl(destination);
      },
      error: error => { this.loading.set(false); this.errorMessage.set(this.errorText(error, 'Those credentials did not work. Please try again.')); }
    });
  }

  private errorText(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
