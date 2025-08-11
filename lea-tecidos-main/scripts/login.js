   
        // Firebase configuration
      const firebaseConfig = window.firebaseConfig;
        
        // Initialize Firebase
        firebase.initializeApp(firebaseConfig);
        const auth = firebase.auth();
        const database = firebase.database();
        
        // Toggle password visibility
        function togglePasswordVisibility() {
            const passwordInput = document.getElementById('password');
            const passwordIcon = document.getElementById('passwordIcon');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                passwordIcon.classList.remove('fa-eye');
                passwordIcon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                passwordIcon.classList.remove('fa-eye-slash');
                passwordIcon.classList.add('fa-eye');
            }
        }
        
        // Form submission
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const loginBtn = document.getElementById('loginBtn');
            loginBtn.innerHTML = '<span class="loading-spinner mr-2"></span> Entrando...';
            loginBtn.disabled = true;
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            
            // Sign in with email and password
            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Login successful
                    document.getElementById('successModal').classList.remove('hidden');
                    
                    // Simulate redirect after 2 seconds
                    setTimeout(() => {
                        window.location.href = 'lista.html';
                    }, 2000);
                })
                .catch((error) => {
                    console.error('Login error:', error);
                    
                    let errorMessage = 'Ocorreu um erro ao tentar fazer login.';
                    switch(error.code) {
                        case 'auth/user-not-found':
                            errorMessage = 'E-mail não cadastrado.';
                            break;
                        case 'auth/wrong-password':
                            errorMessage = 'Senha incorreta. Tente novamente.';
                            break;
                        case 'auth/invalid-email':
                            errorMessage = 'E-mail inválido.';
                            break;
                        case 'auth/user-disabled':
                            errorMessage = 'Esta conta foi desativada.';
                            break;
                    }
                    
                    showError(errorMessage);
                    loginBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Entrar';
                    loginBtn.disabled = false;
                });
        });
        
        // Modal functions
        function closeModal() {
            document.getElementById('successModal').classList.add('hidden');
        }
        
        function showError(message) {
            document.getElementById('errorMessage').textContent = message;
            document.getElementById('errorModal').classList.remove('hidden');
        }
        
        function closeErrorModal() {
            document.getElementById('errorModal').classList.add('hidden');
        }
        
        function redirectToDashboard() {
            window.location.href = 'lista.html';
        }
        
        // Check if user is already logged in
        auth.onAuthStateChanged((user) => {
            if (user) {
                // User is signed in, redirect to dashboard
                window.location.href = 'lista.html';
            }
        });
    