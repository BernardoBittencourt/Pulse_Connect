
-- BLOCO 1: tabelas base (cadastros principais, sem dependencias)


-- Tabela usuario: guarda dados basicos do usuario
CREATE TABLE usuario (
  id_usuario  SERIAL        PRIMARY KEY,
  nome        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL,
  senha       VARCHAR(255)  NOT NULL,
  CONSTRAINT uq_usuario_email UNIQUE (email)
);

-- Tabela programa: programas com datas de inicio e fim
CREATE TABLE programa (
  id_programa SERIAL        PRIMARY KEY,
  titulo      VARCHAR(150)  NOT NULL,
  inicio      DATE          NOT NULL,
  fim         DATE          NOT NULL,
  CONSTRAINT chk_programa_periodo CHECK (fim >= inicio)
);

-- Tabela atividade: atividades, status e nota
CREATE TABLE atividade (
  id_atividade SERIAL          PRIMARY KEY,
  titulo       VARCHAR(150)    NOT NULL,
  status       VARCHAR(20)     NOT NULL,
  data_entrega TIMESTAMP       NOT NULL,
  nota         NUMERIC(5, 2),
  CONSTRAINT chk_atividade_status CHECK (
    status IN ('pendente', 'entregue', 'atrasado')
  ),
  CONSTRAINT chk_atividade_nota CHECK (nota IS NULL OR (nota >= 0 AND nota <= 10))
);

-- Tabela evento: eventos com data e local
CREATE TABLE evento (
  id_evento SERIAL        PRIMARY KEY,
  nome      VARCHAR(150)  NOT NULL,
  data      TIMESTAMP     NOT NULL,
  local     VARCHAR(200)  NOT NULL
);


-- BLOCO 2: perfis ligados ao usuario (aluno e coordenador)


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
  id_aluno        SERIAL   PRIMARY KEY,
  id_usuario      INT      NOT NULL,
  data_nascimento DATE     NOT NULL,
  status_emprego  BOOLEAN  NOT NULL DEFAULT FALSE,
  cpf             CHAR(11) NOT NULL,
  ativo           BOOLEAN  NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_aluno_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
  CONSTRAINT uq_aluno_cpf     UNIQUE (cpf),
  CONSTRAINT uq_aluno_usuario UNIQUE (id_usuario)
);



-- BLOCO 3: mentor e mentoria ligados ao usuario


-- Tabela mentor: perfil de mentor e origem
CREATE TABLE mentor (
  id_mentor       SERIAL        PRIMARY KEY,
  id_usuario      INT           NOT NULL,
  especialidade   VARCHAR(100)  NOT NULL,
  tipo_vinculo    VARCHAR(50)   NOT NULL,
  disponibilidade BOOLEAN       NOT NULL DEFAULT TRUE,
  origem          VARCHAR(100),
  CONSTRAINT fk_mentor_usuario  FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario)   ON DELETE RESTRICT,
  CONSTRAINT uq_mentor_usuario  UNIQUE (id_usuario)
);

-- Tabela mentoria: encontros com mentor, tema e data
CREATE TABLE mentoria (
  id_mentoria          SERIAL        PRIMARY KEY,
  id_mentor            INT           NOT NULL,
  formato              VARCHAR(50)   NOT NULL,
  tema                 VARCHAR(100)  NOT NULL,
  data                 TIMESTAMP     NOT NULL,
  observacoes_privadas TEXT,
  CONSTRAINT fk_mentoria_mentor FOREIGN KEY (id_mentor)
    REFERENCES mentor (id_mentor) ON DELETE RESTRICT
);



-- BLOCO 4: ex-aluno estende aluno e conecta mentor (opcional)


-- Tabela ex_aluno: dados de ex-aluno e relacao com mentor
CREATE TABLE ex_aluno (
  id_aluno            INT     PRIMARY KEY,
  id_mentor           INT,
  empresa             VARCHAR(150),
  data_formatura      DATE    NOT NULL,
  ensino_superior     BOOLEAN NOT NULL DEFAULT FALSE,
  cargo               VARCHAR(100),
  multiplicador       BOOLEAN NOT NULL DEFAULT FALSE,
  disponivel_mentoria BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_ex_aluno_aluno  FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)   ON DELETE CASCADE,
  CONSTRAINT fk_ex_aluno_mentor FOREIGN KEY (id_mentor)
    REFERENCES mentor (id_mentor) ON DELETE SET NULL
);


-- BLOCO 5: tabelas de relacao N:N entre entidades principais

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

-- Tabela realiza: ligacao N:N entre programa e aluno
CREATE TABLE realiza (
  id_programa    INT         NOT NULL,
  id_aluno       INT         NOT NULL,
  data_matricula DATE        NOT NULL DEFAULT CURRENT_DATE,
  status         VARCHAR(20) NOT NULL DEFAULT 'ativo',
  frequencia     INT         NOT NULL DEFAULT 0,
  PRIMARY KEY (id_programa, id_aluno),
  CONSTRAINT fk_realiza_programa FOREIGN KEY (id_programa)
    REFERENCES programa (id_programa) ON DELETE CASCADE,
  CONSTRAINT fk_realiza_aluno    FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)    ON DELETE CASCADE,
  CONSTRAINT chk_realiza_status CHECK (
    status IN ('ativo', 'concluido', 'evadido', 'trancado')
  ),
  CONSTRAINT chk_realiza_frequencia CHECK (frequencia >= 0)
);

-- Tabela participa: ligacao N:N entre evento e aluno
CREATE TABLE participa (
  id_evento INT     NOT NULL,
  id_aluno  INT     NOT NULL,
  presenca  BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id_evento, id_aluno),
  CONSTRAINT fk_participa_evento FOREIGN KEY (id_evento)
    REFERENCES evento (id_evento) ON DELETE CASCADE,
  CONSTRAINT fk_participa_aluno  FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)   ON DELETE CASCADE
);

-- Tabela executa: ligacao N:N entre aluno e atividade
CREATE TABLE executa (
  id_aluno     INT NOT NULL,
  id_atividade INT NOT NULL,
  PRIMARY KEY (id_aluno, id_atividade),
  CONSTRAINT fk_executa_aluno     FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)         ON DELETE CASCADE,
  CONSTRAINT fk_executa_atividade FOREIGN KEY (id_atividade)
    REFERENCES atividade (id_atividade) ON DELETE CASCADE
);

-- Tabela recebe: ligacao N:N entre mentoria e aluno
CREATE TABLE recebe (
  id_mentoria INT NOT NULL,
  id_aluno    INT NOT NULL,
  PRIMARY KEY (id_mentoria, id_aluno),
  CONSTRAINT fk_recebe_mentoria FOREIGN KEY (id_mentoria)
    REFERENCES mentoria (id_mentoria) ON DELETE CASCADE,
  CONSTRAINT fk_recebe_aluno    FOREIGN KEY (id_aluno)
    REFERENCES aluno (id_aluno)    ON DELETE CASCADE
);


-- BLOCO 6: tabela de suporte operacional (sem FKs)

-- Tabela conflitos: conflitos gerados na importacao
CREATE TABLE conflitos (
  id_conflito   SERIAL       PRIMARY KEY,
  cpf           CHAR(11)     NOT NULL,
  tipo_conflito VARCHAR(50)  NOT NULL DEFAULT 'CPF_DUPLICADO',
  mensagem      TEXT,
  criado_em     TIMESTAMP    NOT NULL DEFAULT NOW()
);



-- INDICES: aceleram consultas em campos usados nos filtros


CREATE INDEX idx_aluno_cpf            ON aluno (cpf);
CREATE INDEX idx_aluno_ativo          ON aluno (ativo);
CREATE INDEX idx_aluno_status_emprego ON aluno (status_emprego);

CREATE INDEX idx_aluno_id_usuario       ON aluno (id_usuario);
CREATE INDEX idx_coordenador_id_usuario ON coordenador (id_usuario);
CREATE INDEX idx_mentor_id_usuario      ON mentor (id_usuario);

CREATE INDEX idx_mentoria_id_mentor  ON mentoria (id_mentor);
CREATE INDEX idx_mentoria_data       ON mentoria (data);

CREATE INDEX idx_realiza_id_aluno   ON realiza (id_aluno);
CREATE INDEX idx_participa_id_aluno ON participa (id_aluno);
CREATE INDEX idx_executa_id_aluno   ON executa (id_aluno);
CREATE INDEX idx_recebe_id_aluno    ON recebe (id_aluno);

CREATE INDEX idx_conflitos_cpf ON conflitos (cpf);
