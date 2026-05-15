
-- BLOCO 1: tabelas base (cadastros principais, sem dependencias)


-- Tabela usuario: guarda dados basicos do usuario
CREATE TABLE usuario (
  id_usuario     SERIAL        PRIMARY KEY,
  id_organizacao UUID          NOT NULL,
  nome           VARCHAR(100)  NOT NULL,
  cpf            CHAR(11)      NOT NULL,
  email          VARCHAR(150)  NOT NULL,
  senha          VARCHAR(255)  NOT NULL,
  CONSTRAINT uq_usuario_email UNIQUE (email),
  CONSTRAINT uq_usuario_cpf   UNIQUE (cpf)
);

-- Tabela programa: programas com datas de inicio e fim
CREATE TABLE programa (
  id_programa SERIAL        PRIMARY KEY,
  titulo      VARCHAR(150)  NOT NULL,
  inicio      DATE          NOT NULL,
  fim         DATE          NOT NULL,
  CONSTRAINT chk_programa_periodo CHECK (fim >= inicio)
);

-- Tabela indicador: criterios de avaliacao por programa
CREATE TABLE indicador (
  id_indicador  SERIAL        PRIMARY KEY,
  id_programa   INT           NOT NULL,
  nome_criterio VARCHAR(100)  NOT NULL,
  CONSTRAINT fk_indicador_programa FOREIGN KEY (id_programa)
    REFERENCES programa (id_programa) ON DELETE CASCADE
);

-- Tabela atividade: atividades com status
CREATE TABLE atividade (
  id_atividade SERIAL       PRIMARY KEY,
  status       VARCHAR(20)  NOT NULL,
  CONSTRAINT chk_atividade_status CHECK (
    status IN ('pendente', 'entregue', 'atrasado')
  )
);

-- Tabela evento: eventos com data e local
CREATE TABLE evento (
  id_evento SERIAL        PRIMARY KEY,
  nome      VARCHAR(150)  NOT NULL,
  data      TIMESTAMP     NOT NULL,
  local     VARCHAR(200)  NOT NULL
);


-- BLOCO 2: perfis ligados ao usuario (coordenador, aluno, mentor)


-- Tabela coordenador: perfil de coordenador ligado ao usuario
CREATE TABLE coordenador (
  id_coordenador SERIAL        PRIMARY KEY,
  id_usuario     INT           NOT NULL,
  area           VARCHAR(100)  NOT NULL,
  CONSTRAINT fk_coordenador_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT uq_coordenador_usuario UNIQUE (id_usuario)
);

-- Tabela aluno: perfil de aluno ligado ao usuario
CREATE TABLE aluno (
  id_aluno   SERIAL   PRIMARY KEY,
  id_usuario INT      NOT NULL,
  ativo      BOOLEAN  NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_aluno_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT uq_aluno_usuario UNIQUE (id_usuario)
);

-- Tabela mentor: perfil de mentor cadastrado por coordenador
CREATE TABLE mentor (
  id_mentor        SERIAL        PRIMARY KEY,
  id_usuario       INT           NOT NULL,
  id_coordenador   INT           NOT NULL,
  id_aluno_origem  INT,
  especialidade    VARCHAR(100)  NOT NULL,
  tipo_vinculo     VARCHAR(50)   NOT NULL,
  disponibilidade  BOOLEAN       NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_mentor_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT fk_mentor_coordenador FOREIGN KEY (id_coordenador)
    REFERENCES coordenador (id_coordenador) ON DELETE RESTRICT,
  CONSTRAINT fk_mentor_foi_aluno FOREIGN KEY (id_aluno_origem)
    REFERENCES aluno (id_aluno) ON DELETE SET NULL,
  CONSTRAINT uq_mentor_usuario  UNIQUE (id_usuario),
  CONSTRAINT uq_mentor_foi_aluno UNIQUE (id_aluno_origem)
);


-- BLOCO 3: mentoria e registros da jornada


-- Tabela mentoria: encontros com mentor, tema e data
CREATE TABLE mentoria (
  id_mentoria SERIAL        PRIMARY KEY,
  id_mentor   INT           NOT NULL,
  tema        VARCHAR(100)  NOT NULL,
  formato     VARCHAR(50)   NOT NULL,
  data        TIMESTAMP     NOT NULL,
  duracao     INT           NOT NULL,
  CONSTRAINT fk_mentoria_mentor FOREIGN KEY (id_mentor)
    REFERENCES mentor (id_mentor) ON DELETE RESTRICT,
  CONSTRAINT chk_mentoria_duracao CHECK (duracao > 0)
);

-- Tabela anotacao_privada: observacoes do coordenador sobre aluno
CREATE TABLE anotacao_privada (
  id_anotacao     SERIAL      PRIMARY KEY,
  id_coordenador  INT         NOT NULL,
  id_aluno        INT         NOT NULL,
  conteudo_texto  TEXT        NOT NULL,
  data_registro   TIMESTAMP   NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_anotacao_coordenador FOREIGN KEY (id_coordenador)
    REFERENCES coordenador (id_coordenador) ON DELETE RESTRICT,
  CONSTRAINT fk_anotacao_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno) ON DELETE CASCADE
);

-- Tabela historico_profissional: registros de carreira do aluno
CREATE TABLE historico_profissional (
  id_historico SERIAL        PRIMARY KEY,
  id_aluno     INT           NOT NULL,
  empresa      VARCHAR(150)  NOT NULL,
  cargo        VARCHAR(100)  NOT NULL,
  renda        NUMERIC(10,2),
  data_inicio  DATE          NOT NULL,
  data_fim     DATE,
  CONSTRAINT fk_historico_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno) ON DELETE CASCADE,
  CONSTRAINT chk_historico_periodo CHECK (
    data_fim IS NULL OR data_fim >= data_inicio
  )
);

-- Tabela avaliacao: avaliacao de indicadores por coordenador
CREATE TABLE avaliacao (
  id_avaliacao   SERIAL  PRIMARY KEY,
  id_aluno       INT     NOT NULL,
  id_indicador   INT     NOT NULL,
  id_coordenador INT     NOT NULL,
  escala         INT     NOT NULL,
  CONSTRAINT fk_avaliacao_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno) ON DELETE CASCADE,
  CONSTRAINT fk_avaliacao_indicador FOREIGN KEY (id_indicador)
    REFERENCES indicador (id_indicador) ON DELETE CASCADE,
  CONSTRAINT fk_avaliacao_coordenador FOREIGN KEY (id_coordenador)
    REFERENCES coordenador (id_coordenador) ON DELETE RESTRICT,
  CONSTRAINT chk_avaliacao_escala CHECK (escala BETWEEN 1 AND 5)
);


-- BLOCO 4: tabelas de relacao N:N entre entidades principais

-- Tabela gerencia: ligacao N:N entre coordenador e programa
CREATE TABLE gerencia (
  id_coordenador INT NOT NULL,
  id_programa    INT NOT NULL,
  PRIMARY KEY (id_coordenador, id_programa),
  CONSTRAINT fk_gerencia_coordenador FOREIGN KEY (id_coordenador)
    REFERENCES coordenador (id_coordenador) ON DELETE CASCADE,
  CONSTRAINT fk_gerencia_programa    FOREIGN KEY (id_programa)
    REFERENCES programa (id_programa)       ON DELETE CASCADE
);

-- Tabela define: ligacao N:N entre programa e atividade
CREATE TABLE define (
  id_programa  INT NOT NULL,
  id_atividade INT NOT NULL,
  PRIMARY KEY (id_programa, id_atividade),
  CONSTRAINT fk_define_programa FOREIGN KEY (id_programa)
    REFERENCES programa (id_programa) ON DELETE CASCADE,
  CONSTRAINT fk_define_atividade FOREIGN KEY (id_atividade)
    REFERENCES atividade (id_atividade) ON DELETE CASCADE
);

-- Tabela matricula: ligacao N:N entre programa e aluno
CREATE TABLE matricula (
  id_aluno         INT         NOT NULL,
  id_programa      INT         NOT NULL,
  data_ingresso    DATE        NOT NULL DEFAULT CURRENT_DATE,
  status_conclusao VARCHAR(20) NOT NULL DEFAULT 'em_andamento',
  PRIMARY KEY (id_aluno, id_programa),
  CONSTRAINT fk_matricula_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)    ON DELETE CASCADE,
  CONSTRAINT fk_matricula_programa FOREIGN KEY (id_programa)
    REFERENCES programa (id_programa) ON DELETE CASCADE,
  CONSTRAINT chk_matricula_status CHECK (
    status_conclusao IN ('em_andamento', 'concluido', 'evadido', 'trancado')
  )
);

-- Tabela realiza_entrega: ligacao N:N entre aluno e atividade
CREATE TABLE realiza_entrega (
  id_aluno     INT       NOT NULL,
  id_atividade INT       NOT NULL,
  data_entrega DATE      NOT NULL,
  PRIMARY KEY (id_aluno, id_atividade),
  CONSTRAINT fk_realiza_entrega_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)         ON DELETE CASCADE,
  CONSTRAINT fk_realiza_entrega_atividade FOREIGN KEY (id_atividade)
    REFERENCES atividade (id_atividade) ON DELETE CASCADE
);

-- Tabela participa_evento: ligacao N:N entre evento e aluno
CREATE TABLE participa_evento (
  id_evento INT     NOT NULL,
  id_aluno  INT     NOT NULL,
  presenca  BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id_evento, id_aluno),
  CONSTRAINT fk_participa_evento_evento FOREIGN KEY (id_evento)
    REFERENCES evento (id_evento) ON DELETE CASCADE,
  CONSTRAINT fk_participa_evento_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)   ON DELETE CASCADE
);

-- Tabela participa_mentoria: ligacao N:N entre mentoria e aluno
CREATE TABLE participa_mentoria (
  id_mentoria INT NOT NULL,
  id_aluno    INT NOT NULL,
  PRIMARY KEY (id_mentoria, id_aluno),
  CONSTRAINT fk_participa_mentoria_mentoria FOREIGN KEY (id_mentoria)
    REFERENCES mentoria (id_mentoria) ON DELETE CASCADE,
  CONSTRAINT fk_participa_mentoria_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)    ON DELETE CASCADE
);

-- Tabela acompanha: ligacao N:N entre mentor e aluno
CREATE TABLE acompanha (
  id_mentor INT NOT NULL,
  id_aluno  INT NOT NULL,
  PRIMARY KEY (id_mentor, id_aluno),
  CONSTRAINT fk_acompanha_mentor FOREIGN KEY (id_mentor)
    REFERENCES mentor (id_mentor) ON DELETE CASCADE,
  CONSTRAINT fk_acompanha_aluno FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)  ON DELETE CASCADE
);


-- INDICES: aceleram consultas em campos usados nos filtros

CREATE INDEX idx_usuario_cpf            ON usuario (cpf);
CREATE INDEX idx_usuario_id_organizacao ON usuario (id_organizacao);

CREATE INDEX idx_coordenador_id_usuario ON coordenador (id_usuario);
CREATE INDEX idx_aluno_id_usuario       ON aluno (id_usuario);
CREATE INDEX idx_aluno_ativo            ON aluno (ativo);

CREATE INDEX idx_mentor_id_usuario      ON mentor (id_usuario);
CREATE INDEX idx_mentor_id_coordenador  ON mentor (id_coordenador);
CREATE INDEX idx_mentor_id_aluno_origem ON mentor (id_aluno_origem);

CREATE INDEX idx_indicador_id_programa ON indicador (id_programa);

CREATE INDEX idx_mentoria_id_mentor ON mentoria (id_mentor);
CREATE INDEX idx_mentoria_data      ON mentoria (data);

CREATE INDEX idx_anotacao_id_aluno       ON anotacao_privada (id_aluno);
CREATE INDEX idx_anotacao_id_coordenador ON anotacao_privada (id_coordenador);

CREATE INDEX idx_historico_id_aluno ON historico_profissional (id_aluno);

CREATE INDEX idx_avaliacao_id_aluno       ON avaliacao (id_aluno);
CREATE INDEX idx_avaliacao_id_indicador   ON avaliacao (id_indicador);
CREATE INDEX idx_avaliacao_id_coordenador ON avaliacao (id_coordenador);

CREATE INDEX idx_gerencia_id_programa ON gerencia (id_programa);
CREATE INDEX idx_define_id_atividade  ON define (id_atividade);
CREATE INDEX idx_matricula_id_programa ON matricula (id_programa);
CREATE INDEX idx_realiza_entrega_id_atividade ON realiza_entrega (id_atividade);
CREATE INDEX idx_participa_evento_id_aluno   ON participa_evento (id_aluno);
CREATE INDEX idx_participa_mentoria_id_aluno ON participa_mentoria (id_aluno);
CREATE INDEX idx_acompanha_id_aluno          ON acompanha (id_aluno);
