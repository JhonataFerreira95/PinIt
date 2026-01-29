// Arquivo principal - Inicialização da aplicação

document.addEventListener('DOMContentLoaded', () => {
    console.log('PIN IT - Aplicação iniciada');
    
    // Verificar se há token salvo e carregar pins
    if (APP_STATE.token && APP_STATE.user) {
        // Aguardar um pouco para o mapa inicializar
        setTimeout(() => {
            loadPins();
        }, 500);
    }
});


