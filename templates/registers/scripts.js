// Register Form 1 - Glassmorphism Style JavaScript
// This file extends form-utils.js with form-specific functionality

class RegisterForm1 {
	constructor() {
		this.form = document.getElementById('registerForm');
		this.submitBtn = this.form.querySelector('.register-btn');
		this.passwordToggle = document.getElementById('passwordToggle');
		this.passwordInput = document.getElementById('password');
		this.successMessage = document.getElementById('successMessage');
		this.isSubmitting = false;
        
		this.validators = {
			email: FormUtils.validateEmail,
			password: FormUtils.validatePassword,
			confirm_password: FormUtils.validateConfirmPassword,
			username: FormUtils.validateUsername
		};
        
		this.init();
	}
    
	init() {
		this.addEventListeners();
		FormUtils.setupFloatingLabels(this.form);
		this.addInputAnimations();
		FormUtils.setupPasswordToggle(this.passwordInput, this.passwordToggle);
		this.setupSocialButtons();
		FormUtils.addSharedAnimations();
	}
    
	addEventListeners() {
		// Form submission
		this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
		// Real-time validation
		Object.keys(this.validators).forEach(fieldName => {
			const field = document.getElementById(fieldName);
			if (field) {
				field.addEventListener('blur', () => this.validateField(fieldName));
				field.addEventListener('input', () => FormUtils.clearError(fieldName));
			}
		});
        
		// Enhanced focus effects
		const inputs = this.form.querySelectorAll('input');
		inputs.forEach(input => {
			input.addEventListener('focus', (e) => this.handleFocus(e));
			input.addEventListener('blur', (e) => this.handleBlur(e));
		});
	}
    
	addInputAnimations() {
		const inputs = this.form.querySelectorAll('input');
		inputs.forEach((input, index) => {
			setTimeout(() => {
				input.style.opacity = '1';
				input.style.transform = 'translateY(0)';
			}, index * 150);
		});
	}
    
	setupSocialButtons() {
		const socialButtons = document.querySelectorAll('.social-btn');
		socialButtons.forEach(btn => {
			btn.addEventListener('click', (e) => this.handleSocialRegister(e));
		});
	}
    
	handleFocus(e) {
		const wrapper = e.target.closest('.input-wrapper');
		if (wrapper) {
			wrapper.classList.add('focused');
		}
	}
    
	handleBlur(e) {
		const wrapper = e.target.closest('.input-wrapper');
		if (wrapper) {
			wrapper.classList.remove('focused');
		}
	}
    
	async handleSubmit(e) {
		e.preventDefault();
		if (this.isSubmitting) return;
		const isValid = this.validateForm();
		if (isValid) {
			await this.submitForm();
		} else {
			this.shakeForm();
		}
	}
    
	validateForm() {
		let isValid = true;
		Object.keys(this.validators).forEach(fieldName => {
			if (!this.validateField(fieldName)) {
				isValid = false;
			}
		});
		return isValid;
	}
    
	validateField(fieldName) {
		const field = document.getElementById(fieldName);
		const validator = this.validators[fieldName];
		if (!field || !validator) return true;
		const result = validator(field.value.trim(), field);
		if (result.isValid) {
			FormUtils.clearError(fieldName);
			FormUtils.showSuccess(fieldName);
		} else {
			FormUtils.showError(fieldName, result.message);
		}
		return result.isValid;
	}
    
	shakeForm() {
		this.form.style.animation = 'shake 0.5s ease-in-out';
		setTimeout(() => {
			this.form.style.animation = '';
		}, 500);
	}
    
	async submitForm() {
		this.isSubmitting = true;
		this.submitBtn.classList.add('loading');
		try {
			const email = document.getElementById('email').value;
			const password = document.getElementById('password').value;
			const username = document.getElementById('username').value;
			// Use shared register simulation
			await FormUtils.simulateRegister(email, password, username);
			this.showSuccessMessage();
		} catch (error) {
			console.error('Register error:', error);
			this.showRegisterError(error.message);
		} finally {
			this.isSubmitting = false;
			this.submitBtn.classList.remove('loading');
		}
	}
    
	showSuccessMessage() {
		this.form.style.opacity = '0';
		this.form.style.transform = 'translateY(-20px)';
		const elementsToHide = ['.divider', '.social-login', '.login-link'];
		elementsToHide.forEach(selector => {
			const element = document.querySelector(selector);
			if (element) {
				element.style.opacity = '0';
				element.style.transform = 'translateY(-20px)';
			}
		});
		setTimeout(() => {
			this.form.style.display = 'none';
			elementsToHide.forEach(selector => {
				const element = document.querySelector(selector);
				if (element) element.style.display = 'none';
			});
			this.successMessage.classList.add('show');
			setTimeout(() => {
				this.simulateRedirect();
			}, 3000);
		}, 300);
	}
    
	simulateRedirect() {
		setTimeout(() => {
			this.resetForm();
		}, 2000);
	}
    
	showRegisterError(message) {
		FormUtils.showNotification(message || 'Register failed. Please try again.', 'error', this.form);
		const card = document.querySelector('.register-card');
		card.style.animation = 'shake 0.5s ease-in-out';
		setTimeout(() => {
			card.style.animation = '';
		}, 500);
	}
    
	resetForm() {
		this.successMessage.classList.remove('show');
		setTimeout(() => {
			const elementsToShow = ['.divider', '.social-login', '.login-link'];
			this.form.style.display = 'block';
			elementsToShow.forEach(selector => {
				const element = document.querySelector(selector);
				if (element) {
					element.style.display = 'block';
				}
			});
			this.form.reset();
			Object.keys(this.validators).forEach(fieldName => {
				FormUtils.clearError(fieldName);
			});
			this.form.style.opacity = '1';
			this.form.style.transform = 'translateY(0)';
			elementsToShow.forEach(selector => {
				const element = document.querySelector(selector);
				if (element) {
					element.style.opacity = '1';
					element.style.transform = 'translateY(0)';
				}
			});
			const inputs = this.form.querySelectorAll('input');
			inputs.forEach(input => {
				input.classList.remove('has-value');
			});
			if (this.passwordInput) {
				this.passwordInput.type = 'password';
				const eyeIcon = this.passwordToggle?.querySelector('.eye-icon');
				if (eyeIcon) {
					eyeIcon.classList.remove('show-password');
				}
			}
		}, 300);
	}
    
	handleSocialRegister(e) {
		const btn = e.currentTarget;
		const provider = btn.classList.contains('google-btn') ? 'Google' : 'GitHub';
		btn.style.transform = 'scale(0.95)';
		btn.style.opacity = '0.8';
		setTimeout(() => {
			btn.style.transform = 'scale(1)';
			btn.style.opacity = '1';
		}, 200);
		FormUtils.showNotification(`Connecting to ${provider}...`, 'info', this.form);
	}
    
	// Public methods
	validate() {
		return this.validateForm();
	}
    
	getFormData() {
		const formData = new FormData(this.form);
		const data = {};
		for (let [key, value] of formData.entries()) {
			data[key] = value;
		}
		return data;
	}
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
	const registerCard = document.querySelector('.register-card');
	FormUtils.addEntranceAnimation(registerCard);
	new RegisterForm1();
});

document.addEventListener('visibilitychange', () => {
	if (document.visibilityState === 'visible') {
		const activeElement = document.activeElement;
		if (activeElement && activeElement.tagName !== 'INPUT') {
			const usernameInput = document.querySelector('#username');
			if (usernameInput && !usernameInput.value) {
				setTimeout(() => usernameInput.focus(), 100);
			}
		}
	}
});
