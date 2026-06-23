let aulas = [];
async function carregarAulas(idPrograma) {
  try {
    const res = await fetch("/programas/" + idPrograma + "/aulas");
    if (!res.ok) throw new Error("Erro ao carregar aulas");
    const dados = await res.json();
    aulas = dados.map(function (a) {
      return {
        id: a.id_aula,
        nome: a.titulo,
        data: a.data_aula || "",
        status: null,
      };
    });
  } catch (err) {
    console.warn("Usando aulas padrão:", err);
    aulas = [
      { id: 1, nome: "Aula 01", data: "", status: null },
      { id: 2, nome: "Aula 02", data: "", status: null },
      { id: 3, nome: "Aula 03", data: "", status: null },
      { id: 4, nome: "Aula 04", data: "", status: null },
      { id: 5, nome: "Aula 05", data: "", status: null },
      { id: 6, nome: "Aula 06", data: "", status: null },
      { id: 7, nome: "Aula 07", data: "", status: null },
      { id: 8, nome: "Aula 08", data: "", status: null },
    ];
  }
  renderizarAulas();
}

const listaAulas = document.getElementById("listaAulas");
const percentualFreq = document.getElementById("percentualFreq");
const barraFreq = document.getElementById("barraFreq");
const totalRegistradas = document.getElementById("totalRegistradas");
const totalAulas = document.getElementById("totalAulas");

// Lê o ID do aluno da URL (?id=X) para carregar e salvar frequências corretas
const urlParams = new URLSearchParams(window.location.search);
const idAluno = urlParams.get("id");

// Recalcula e exibe o percentual de presença com base nos status atuais das aulas
function atualizarPercentual() {
  const registradas = aulas.filter(function (a) {
    return a.status !== null;
  }).length;
  const presentes = aulas.filter(function (a) {
    return a.status === "presente";
  }).length;
  const percentual =
    registradas > 0 ? Math.round((presentes / registradas) * 100) : 0;

  if (percentualFreq) percentualFreq.textContent = percentual + "%";
  if (barraFreq) barraFreq.style.width = percentual + "%";
  if (totalRegistradas) totalRegistradas.textContent = registradas;
  if (totalAulas) totalAulas.textContent = aulas.length;

  if (barraFreq) {
    if (percentual >= 75) barraFreq.style.background = "#25B057";
    else if (percentual >= 50) barraFreq.style.background = "#F59E0B";
    else barraFreq.style.background = "#DC2626";
  }
}

// Renderiza a lista de aulas com os botões de presença/ausência e chama atualizarPercentual
function renderizarAulas() {
  if (!listaAulas) return;
  listaAulas.innerHTML = "";

  aulas.forEach(function (aula) {
    const item = document.createElement("div");
    item.className =
      "aula-item" + (aula.status ? " aula-item--" + aula.status : "");
    item.id = "aula-" + aula.id;

    item.innerHTML =
      '<div class="aula-info">' +
      '<p class="aula-info__nome">' +
      aula.nome +
      "</p>" +
      '<p class="aula-info__data">' +
      aula.data +
      "</p>" +
      "</div>" +
      '<div class="aula-botoes">' +
      '<button class="btn-presenca ' +
      (aula.status === "presente" ? "ativo" : "") +
      '" ' +
      'onclick="registrar(' +
      aula.id +
      ", 'presente')\">✓ Presente</button>" +
      '<button class="btn-ausencia ' +
      (aula.status === "ausente" ? "ativo" : "") +
      '" ' +
      'onclick="registrar(' +
      aula.id +
      ", 'ausente')\">✗ Ausente</button>" +
      "</div>";

    listaAulas.appendChild(item);
  });

  atualizarPercentual();
}

// Alterna o status de presença de uma aula; clicar no mesmo botão novamente limpa o status
function registrar(idAula, novoStatus) {
  const aula = aulas.find(function (a) {
    return a.id === idAula;
  });
  if (!aula) return;
  aula.status = aula.status === novoStatus ? null : novoStatus;
  renderizarAulas();
}

// =============================================
// INICIALIZAÇÃO
// =============================================
document.addEventListener("DOMContentLoaded", function () {
  // Sidebar
  const nome = localStorage.getItem("nomeUsuario") || "C";
  const nomeCoord = document.getElementById("nomeCoord");
  if (nomeCoord) nomeCoord.textContent = nome;

  const fotoCoord = localStorage.getItem("fotoCoord");
  if (fotoCoord) {
    const av = document.querySelector(".sidebar__avatar");
    if (av) av.src = fotoCoord;
  }

  // Corrige link "Voltar ao Perfil" com o ID real do aluno
  const linkVoltar = document.getElementById("linkVoltarPerfil");
  if (linkVoltar && idAluno) {
    linkVoltar.href = "perfilAluno.html?id=" + idAluno;
  }

  configurarBtnSalvar();

  // Sem ID de aluno na URL não há como carregar/salvar frequências reais:
  // carrega as aulas (fallback) apenas para a tela não ficar vazia.
  if (!idAluno) {
    fetch("/alunos/" + idAluno + "/portal")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (dados) {
        var idPrograma = dados && dados.id_programa ? dados.id_programa : 1;
        carregarAulas(idPrograma);
      })
      .catch(function () {
        carregarAulas(1);
      });
    configurarBtnSalvar();
    return;
  }

  // Carrega nome do aluno para o subtítulo
  fetch("/alunos/" + idAluno + "/portal")
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (dados) {
      if (!dados) return;
      const subtitulo = document.getElementById("subtituloFrequencia");
      if (subtitulo) {
        const nome = dados.usuario ? dados.usuario.nome : "Aluno(a)";
        const prog = dados.programa_ingresso
          ? " — " + dados.programa_ingresso
          : "";
        subtitulo.textContent = "Aluno(a): " + nome + prog;
      }
    })
    .catch(function () {});

  // Carrega frequência já salva no banco
  fetch("/frequencia?id_aluno=" + idAluno)
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (registros) {
      // registros = [{ id_aula: N, status: 'presente'|'ausente' }, ...]
      registros.forEach(function (reg) {
        const aula = aulas.find(function (a) {
          return a.id === reg.id_aula;
        });
        if (aula) aula.status = reg.status;
      });
      fetch("/alunos/" + idAluno + "/portal")
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (dados) {
          var idPrograma = dados && dados.id_programa ? dados.id_programa : 1;
          carregarAulas(idPrograma);
        })
        .catch(function () {
          carregarAulas(1);
        });
    })
    .catch(function () {
      fetch("/alunos/" + idAluno + "/portal")
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (dados) {
          var idPrograma = dados && dados.id_programa ? dados.id_programa : 1;
          carregarAulas(idPrograma);
        })
        .catch(function () {
          carregarAulas(1);
        });
    });

  renderizarAulas();
});

// Busca GET /programas e retorna o id do programa cujo título/nome casa com
// programaNome (programa_ingresso do aluno). Retorna null se não encontrar —
// nesse caso carregarAulas usa o fallback de 8 aulas genéricas.
async function descobrirIdPrograma(programaNome) {
  if (!programaNome) return null;
  try {
    const r = await fetch('/programas');
    if (!r.ok) return null;
    const programas = await r.json();
    if (!Array.isArray(programas)) return null;

    const alvo = programaNome.trim().toLowerCase();
    const achado = programas.find(function (p) {
      const nome = String(p.titulo || p.nome || '').trim().toLowerCase();
      return nome && (nome === alvo || nome.includes(alvo) || alvo.includes(nome));
    });
    if (!achado) return null;
    return achado.id_programa != null ? achado.id_programa
         : (achado.id != null ? achado.id : null);
  } catch (e) {
    return null;
  }
}

// Configura o botão "Salvar Frequência" para persistir os registros no banco via POST /frequencia
function configurarBtnSalvar() {
  const btn = document.getElementById("btnSalvar");
  if (!btn) return;

  btn.addEventListener("click", function () {
    if (!idAluno) {
      alert(
        "Não foi possível identificar o aluno. Acesse esta página a partir do perfil do aluno.",
      );
      return;
    }

    const registros = aulas
      .filter(function (a) {
        return a.status !== null;
      })
      .map(function (a) {
        return { id: a.id, status: a.status };
      });

    if (registros.length === 0) {
      alert("Marque pelo menos uma aula antes de salvar.");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Salvando...";

    fetch("/frequencia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_aluno: Number(idAluno), registros: registros }),
    })
      .then(function (r) {
        if (!r.ok) {
          return r.json().then(function (body) {
            throw new Error(body.error || body.message || "Erro " + r.status);
          });
        }
        alert("Frequência salva com sucesso!");
      })
      .catch(function (err) {
        alert("Não foi possível salvar a frequência: " + err.message);
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Salvar Frequência";
      });
  });
}

// Remove a sessão do coordenador e redireciona para o login; preserva a foto local
function logout() {
  if (confirm("Deseja realmente sair?")) {
    const foto = localStorage.getItem("fotoCoord");
    localStorage.clear();
    if (foto) localStorage.setItem("fotoCoord", foto);
    window.location.href = "../index.html";
  }
}
