// Funções de autenticação

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function hideLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showRegisterModal() {
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('registerModal').style.display = 'block';
}

function hideRegisterModal() {
    document.getElementById('registerModal').style.display = 'none';
}

function updateRegisterFields() {
    const type = document.getElementById('registerType').value;
    const usuarioFields = document.getElementById('usuarioFields');
    const corporacaoFields = document.getElementById('corporacaoFields');
    const cnpjField = document.getElementById('registerCnpj');
    const nomeField = document.getElementById('registerNome');
    const nomeCorporacaoField = document.getElementById('registerNomeCorporacao');
    
    if (type === 'usuario') {
        usuarioFields.style.display = 'block';
        corporacaoFields.style.display = 'none';
        // Desabilitar campos de corporação e habilitar Nome
        cnpjField.disabled = true;
        cnpjField.removeAttribute('required');
        nomeCorporacaoField.disabled = true;
        nomeCorporacaoField.removeAttribute('required');
        nomeField.disabled = false;
    } else {
        usuarioFields.style.display = 'none';
        corporacaoFields.style.display = 'block';
        // Desabilitar Nome e habilitar campos de corporação
        nomeField.disabled = true;
        nomeField.removeAttribute('required');
        nomeCorporacaoField.disabled = false;
        cnpjField.disabled = false;
    }
}

async function login(email, password, type) {
    try {
        const endpoint = type === 'usuario' 
            ? API_CONFIG.ENDPOINTS.AUTH.USUARIO 
            : API_CONFIG.ENDPOINTS.AUTH.CORPORACAO;
        
        const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                [type === 'usuario' ? 'emailUsuario' : 'emailCoporacao']: email,
                [type === 'usuario' ? 'senhaUsuario' : 'senhaCorporacao']: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Erro ao fazer login');
        }

        // Salvar token e informações do usuário
        APP_STATE.token = data.token;
        APP_STATE.user = type === 'usuario' ? data.usuario : data.corporacao;
        // Normalizar userType para garantir consistência
        APP_STATE.userType = type.toLowerCase().trim();

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.usuario || data.corporacao));
        localStorage.setItem('userType', APP_STATE.userType);
        
        console.log('✅ [AUTH] Estado atualizado:', {
            token: APP_STATE.token ? 'existe' : 'não existe',
            user: APP_STATE.user,
            userType: APP_STATE.userType
        });

        hideLoginModal();
        updateUIAfterLogin();
        loadPins();

        return true;
    } catch (error) {
        showError('loginError', error.message);
        return false;
    }
}

async function register(data, type) {
    try {
        const endpoint = type === 'usuario' 
            ? API_CONFIG.ENDPOINTS.USUARIOS 
            : API_CONFIG.ENDPOINTS.CORPORACOES;
        
        const payload = type === 'usuario' 
            ? {
                nomeUsuario: data.nome,
                emailUsuario: data.email,
                senhaUsuario: data.password
            }
            : {
                nomeCorporacao: data.nomeCorporacao,
                emailCoporacao: data.email,
                senhaCorporacao: data.password,
                cnpjCoporacao: data.cnpj
            };

        const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Erro ao registrar');
        }

        // Fazer login automaticamente após registro
        return await login(data.email, data.password, type);
    } catch (error) {
        showError('registerError', error.message);
        return false;
    }
}

function logout() {
    APP_STATE.token = null;
    APP_STATE.user = null;
    APP_STATE.userType = null;
    APP_STATE.currentPin = null;

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');

    // Limpar mapa
    if (APP_STATE.map) {
        Object.values(APP_STATE.markers).forEach(marker => {
            APP_STATE.map.removeLayer(marker);
        });
        APP_STATE.markers = {};
    }

    updateUIAfterLogout();
    showLoginModal();
}

function updateUIAfterLogin() {
    document.getElementById('userInfo').style.display = 'flex';
    document.getElementById('sidebar').style.display = 'block';
    
    const userName = APP_STATE.userType === 'usuario' 
        ? APP_STATE.user.nome || APP_STATE.user.nomeUsuario
        : APP_STATE.user.nome || APP_STATE.user.nomeCorporacao || APP_STATE.user.email || APP_STATE.user.emailCoporacao;
    
    document.getElementById('userName').textContent = userName;
}

function updateUIAfterLogout() {
    document.getElementById('userInfo').style.display = 'none';
    document.getElementById('sidebar').style.display = 'none';
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
    setTimeout(() => {
        errorElement.classList.remove('show');
    }, 5000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = document.getElementById('loginType').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        await login(email, password, type);
    });

    // Register Form
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Limpar erros anteriores
        const errorElement = document.getElementById('registerError');
        errorElement.textContent = '';
        errorElement.classList.remove('show');
        
        const type = document.getElementById('registerType').value;
        
        // Validação manual antes de submeter
        const nome = document.getElementById('registerNome').value.trim();
        const nomeCorporacao = document.getElementById('registerNomeCorporacao').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const cnpj = document.getElementById('registerCnpj').value.trim();
        
        // Validar campos obrigatórios baseado no tipo
        let isValid = true;
        let errorMessage = '';
        
        if (type === 'usuario') {
            if (!nome) {
                isValid = false;
                errorMessage = 'O nome é obrigatório';
                document.getElementById('registerNome').focus();
            } else if (!email) {
                isValid = false;
                errorMessage = 'O email é obrigatório';
                document.getElementById('registerEmail').focus();
            } else if (!password) {
                isValid = false;
                errorMessage = 'A senha é obrigatória';
                document.getElementById('registerPassword').focus();
            }
        } else {
            if (!nomeCorporacao) {
                isValid = false;
                errorMessage = 'O nome da corporação é obrigatório';
                document.getElementById('registerNomeCorporacao').focus();
            } else if (!cnpj) {
                isValid = false;
                errorMessage = 'O CNPJ é obrigatório';
                document.getElementById('registerCnpj').focus();
            } else if (!email) {
                isValid = false;
                errorMessage = 'O email é obrigatório';
                document.getElementById('registerEmail').focus();
            } else if (!password) {
                isValid = false;
                errorMessage = 'A senha é obrigatória';
                document.getElementById('registerPassword').focus();
            }
        }
        
        if (!isValid) {
            showError('registerError', errorMessage);
            return;
        }
        
        const data = {
            nome: nome,
            nomeCorporacao: nomeCorporacao,
            email: email,
            password: password,
            cnpj: cnpj
        };
        await register(data, type);
    });

    // Register Type Change
    document.getElementById('registerType').addEventListener('change', updateRegisterFields);
    
    // Inicializar campos ao carregar a página
    updateRegisterFields();

    // Buttons
    document.getElementById('registerBtn').addEventListener('click', showRegisterModal);
    document.getElementById('backToLoginBtn').addEventListener('click', () => {
        hideRegisterModal();
        showLoginModal();
    });
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Update email label based on login type
    document.getElementById('loginType').addEventListener('change', (e) => {
        document.getElementById('emailLabel').textContent = 
            e.target.value === 'usuario' ? 'Email:' : 'Email da Corporação:';
    });

    // Verificar se já está logado
    if (APP_STATE.token && APP_STATE.user) {
        updateUIAfterLogin();
    } else {
        showLoginModal();
    }
});


