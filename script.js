const usuarios = [];
let usuarioEditando = null;
let currentSort = 'date';

function validarEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function emailJaExiste(email, idIgnorar = null) {
    const emailNormalizado = email.trim().toLowerCase();
    
    return usuarios.some(usuario => {
        if (idIgnorar && usuario.id === idIgnorar) return false;
        return usuario.email.trim().toLowerCase() === emailNormalizado;
    });
}

function criarUsuario(nome, email) {
    const usuario = {
        id: crypto.randomUUID(),
        nome: nome.trim(),
        email: email.trim(),
        dataCriacao: new Date().toISOString()
    };
    usuarios.push(usuario);
    return usuario;
}

function aplicarOrdenacao(lista) {
    const listaCopy = [...lista];
    
    if (currentSort === 'name') {
        listaCopy.sort((a, b) => a.nome.localeCompare(b.nome));
    } else {
        listaCopy.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
    }
    
    return listaCopy;
}

function atualizarBotoesOrdenacao() {
    const btnName = document.getElementById('sortName');
    const btnDate = document.getElementById('sortDate');
    
    if (currentSort === 'name') {
        btnName.classList.add('active');
        btnDate.classList.remove('active');
    } else {
        btnDate.classList.add('active');
        btnName.classList.remove('active');
    }
}

function cancelarEdicao() {
    usuarioEditando = null;
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
    
    const btnSalvar = document.querySelector('.btn-cadastrar');
    const btnCancelar = document.querySelector('.btn-cancelar');
    
    btnSalvar.innerHTML = "Salvar Usuário";
    btnSalvar.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    btnCancelar.style.display = "none";
}

function cadastrarUsuario() {
    const nomeInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    
    const nome = nomeInput.value;
    const email = emailInput.value;

    if (!nome || !email) {
        alert("Preencha todos os campos!");
        return;
    }
    
    if (!validarEmail(email)) {
        alert("Email inválido! Use um formato como: usuario@exemplo.com");
        return;
    }

    if (usuarioEditando) {
        if (emailJaExiste(email, usuarioEditando.id)) {
            alert(`O email "${email}" já está cadastrado!`);
            return;
        }
        
        usuarioEditando.nome = nome.trim();
        usuarioEditando.email = email.trim();
        usuarioEditando = null;
        
        const btnSalvar = document.querySelector('.btn-cadastrar');
        const btnCancelar = document.querySelector('.btn-cancelar');
        
        btnSalvar.innerHTML = "Salvar Usuário";
        btnSalvar.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
        btnCancelar.style.display = "none";
        
    } else {
        if (emailJaExiste(email)) {
            alert(`O email "${email}" já está cadastrado!`);
            return;
        }
        
        criarUsuario(nome, email);
    }

    nomeInput.value = "";
    emailInput.value = "";
    
    renderizarUsuarios();
    atualizarEstatisticas();
}

function deletarUsuario(id) {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
        const index = usuarios.findIndex(u => u.id === id);
        if (index !== -1) {
            usuarios.splice(index, 1);
        }
        renderizarUsuarios();
        atualizarEstatisticas();
    }
}

function editarUsuario(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (!usuario) return;

    usuarioEditando = usuario;
    
    document.getElementById("name").value = usuario.nome;
    document.getElementById("email").value = usuario.email;
    
    const btnSalvar = document.querySelector('.btn-cadastrar');
    const btnCancelar = document.querySelector('.btn-cancelar');
    
    btnSalvar.innerHTML = "Atualizar Usuário";
    btnSalvar.style.background = "linear-gradient(135deg, #ff9800, #f57c00)";
    btnCancelar.style.display = "block";
    
    document.getElementById("name").focus();
}

function filtrarUsuarios() {
    const searchTerm = document.getElementById("search").value.toLowerCase().trim();
    
    if (!searchTerm) {
        return usuarios;
    }
    
    return usuarios.filter(usuario => 
        usuario.nome.toLowerCase().includes(searchTerm) ||
        usuario.email.toLowerCase().includes(searchTerm) ||
        usuario.id.toLowerCase().includes(searchTerm)
    );
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatarData(dataISO) {
    if (!dataISO) return '';
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function atualizarEstatisticas() {
    const totalUsers = document.getElementById('totalUsers');
    totalUsers.textContent = usuarios.length;
}

function renderizarUsuarios() {
    const lista = document.getElementById("listaUsuarios");
    
    let usuariosFiltrados = filtrarUsuarios();
    usuariosFiltrados = aplicarOrdenacao(usuariosFiltrados);
    
    lista.innerHTML = "";

    if (usuariosFiltrados.length === 0) {
        lista.innerHTML = '<div class="empty-state">Nenhum usuário encontrado</div>';
        return;
    }

    usuariosFiltrados.forEach(usuario => {
        const card = document.createElement("div");
        card.classList.add("usuario");
        
        const idCurto = usuario.id.substring(0, 8);
        const dataFormatada = formatarData(usuario.dataCriacao);
        
        card.innerHTML = `
            <div class="usuario-info">
                <strong>${escapeHtml(usuario.nome)}</strong>
                <span>${escapeHtml(usuario.email)}</span>
                <div class="details">
                    <small>ID: ${idCurto}...</small>
                    <small>Cadastro: ${dataFormatada}</small>
                </div>
            </div>
            <div class="acoes">
                <button class="editar" onclick="editarUsuario('${usuario.id}')">
                    Editar
                </button>
                <button class="excluir" onclick="deletarUsuario('${usuario.id}')">
                    Excluir
                </button>
            </div>
        `;
        lista.appendChild(card);
    });
}

document.getElementById('name').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') cadastrarUsuario();
});

document.getElementById('email').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') cadastrarUsuario();
});

document.getElementById('sortName').addEventListener('click', function() {
    currentSort = 'name';
    atualizarBotoesOrdenacao();
    renderizarUsuarios();
});

document.getElementById('sortDate').addEventListener('click', function() {
    currentSort = 'date';
    atualizarBotoesOrdenacao();
    renderizarUsuarios();
});

document.querySelector('.btn-cadastrar').addEventListener('click', cadastrarUsuario);
document.querySelector('.btn-cancelar').addEventListener('click', cancelarEdicao);

document.getElementById('search').addEventListener('input', function() {
    renderizarUsuarios();
});

renderizarUsuarios();
atualizarEstatisticas();
atualizarBotoesOrdenacao();