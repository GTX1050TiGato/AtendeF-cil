
        
        // Firebase configuration
      const firebaseConfig = window.firebaseConfig;
        
        // Initialize Firebase
        firebase.initializeApp(firebaseConfig);
        const database = firebase.database();
        const clientesRef = database.ref('clientes');
        
        // Phone number detection
        async function detectPhoneNumber() {
            // Try WebOTP API (Android Chrome)
            if ('OTPCredential' in window) {
                try {
                    const content = await navigator.credentials.get({
                        otp: { transport:['sms'] }
                    });
                    if (content && content.code) {
                        const phoneNumber = content.code.replace(/\D/g, '');
                        document.getElementById('phone').value = phoneNumber;
                        formatPhoneInput(document.getElementById('phone'));
                        return true;
                    }
                } catch (err) {
                    console.log('WebOTP error:', err);
                }
            }
            
            // Check for autofill
            return checkAutofillPhone();
        }
        
        function initPhoneDetection() {
            detectPhoneNumber().then(success => {
                if (!success) {
                    // Show WhatsApp option as fallback
                    document.getElementById('whatsappOption').classList.remove('hidden');
                }
            });
        }
        
        function checkAutofillPhone() {
            return new Promise(resolve => {
                const phoneField = document.getElementById('phone');
                setTimeout(() => {
                    if (phoneField.value) {
                        formatPhoneInput(phoneField);
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                }, 500);
            });
        }
        
        // Phone input formatting
        function formatPhoneInput(input) {
            let value = input.value.replace(/\D/g, '');
            
            if (value.length > 0) {
                value = '(' + value;
            }
            if (value.length > 3) {
                value = value.substring(0, 3) + ') ' + value.substring(3);
            }
            if (value.length > 10) {
                value = value.substring(0, 10) + '-' + value.substring(10);
            }
            if (value.length > 15) {
                value = value.substring(0, 15);
            }
            
            input.value = value;
        }
        
        document.getElementById('phone').addEventListener('input', function(e) {
            formatPhoneInput(e.target);
        });
        
        // Form submission
        document.getElementById('contactForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submitBtn');
            submitBtn.innerHTML = '<span class="loading-spinner mr-2"></span> Cadastrando...';
            submitBtn.disabled = true;
            
            const name = document.getElementById('name').value.trim();
            const surname = document.getElementById('surname').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const timestamp = new Date().toISOString();
            
            const phoneRegex = /^\(\d{2}\) \d{5}-\d{4}$/;
            if (!phoneRegex.test(phone)) {
                showError('Por favor, insira um número de celular válido no formato (99) 99999-9999');
                submitBtn.innerHTML = '<i class="fas fa-star mr-2"></i>Quero me cadastrar';
                submitBtn.disabled = false;
                return;
            }
            
            const clienteData = {
                nome: name,
                sobrenome: surname,
                telefone: phone,
                dataCadastro: timestamp,
                tipo: "formulario-web"
            };
            
            clientesRef.push(clienteData)
                .then(() => {
                    document.getElementById('successModal').classList.remove('hidden');
                    this.reset();
                    submitBtn.innerHTML = '<i class="fas fa-star mr-2"></i>Quero me cadastrar';
                    submitBtn.disabled = false;
                })
                .catch((error) => {
                    console.error('Error:', error);
                    showError('Ocorreu um erro ao tentar cadastrar. Por favor, tente novamente ou use o WhatsApp.');
                    submitBtn.innerHTML = '<i class="fas fa-star mr-2"></i>Quero me cadastrar';
                    submitBtn.disabled = false;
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
   