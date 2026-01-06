document.addEventListener('DOMContentLoaded', () => {
    const switchBtn = document.getElementById('switch-mode');
    const title = document.getElementById('title');
    const submitBtn = document.getElementById('submit-btn');
    const hint = document.getElementById('toggle-hint');
    const authModeInput = document.getElementById('auth-mode'); // Get hidden input

    let isLogin = false; 

    switchBtn.addEventListener('click', () => {
        isLogin = !isLogin;
        
        // Switch the mode value for the server
        authModeInput.value = isLogin ? 'login' : 'signup';

        const card = document.querySelector('.auth-card');
        card.style.animation = 'none';
        void card.offsetWidth; 
        card.style.animation = 'slideDown 0.4s ease-out';

        if (isLogin) {
            title.innerText = 'Log In';
            submitBtn.innerText = 'Log In';
            hint.innerText = "Don't have an account?";
            switchBtn.innerText = 'Sign up';
        } else {
            title.innerText = 'Create Account';
            submitBtn.innerText = 'Sign Up';
            hint.innerText = "Already have an account?";
            switchBtn.innerText = 'Log in';
        }
    });
});