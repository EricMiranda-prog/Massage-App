import { ASK_FIRST, NEVER_ON, PRESSURE_RULE, RED_FLAGS } from '../data/safety';
import { SOURCES } from '../data/sources';
import { Alert, ChevronLeft } from '../components/Icons';

export function RedFlagList() {
  return (
    <ul className="safety-list">
      {RED_FLAGS.map((f) => (
        <li key={f}>
          <Alert size={16} />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}

export function SafetyScreen({ onBack }: { onBack: () => void }) {
  return (
    <>
      <header className="topbar">
        <button type="button" className="topbar__back" onClick={onBack}>
          <ChevronLeft size={22} />
          Voltar
        </button>
        <h1 className="topbar__title">Segurança</h1>
      </header>
      <main className="page">
        <p className="page__lede">
          As orientações deste app servem para dores musculares comuns. Elas não substituem a avaliação de um médico
          ou fisioterapeuta.
        </p>

        <section className="safety-section">
          <h2>Não massageie e procure atendimento se houver</h2>
          <RedFlagList />
        </section>

        <section className="safety-section">
          <h2>Converse com um profissional antes, em caso de</h2>
          <ul className="safety-list">
            {ASK_FIRST.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="safety-section">
          <h2>Nunca massageie sobre</h2>
          <ul className="safety-list">
            {NEVER_ON.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="safety-section">
          <h2>Quanto apertar</h2>
          <p className="safety-text">{PRESSURE_RULE}</p>
        </section>

        <section className="safety-section">
          <h2>Fontes</h2>
          <p className="page__lede safety-text">
            Todas as técnicas foram reescritas com palavras próprias a partir destas referências.
          </p>
          <ul className="safety-list">
            {Object.values(SOURCES).map((s) => (
              <li key={s.id}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </section>
        <section className="safety-section" aria-labelledby="credits-title">
          <h2 id="credits-title">Modelo 3D do corpo</h2>
          <p className="safety-text">
            Músculos do{' '}
            <a href="https://github.com/LluisV/Z-Anatomy" target="_blank" rel="noreferrer">
              Z-Anatomy
            </a>{' '}
            (CC BY-SA 4.0), baseado no{' '}
            <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">
              BodyParts3D, © The Database Center for Life Science
            </a>{' '}
            (CC BY-SA 2.1 Japão). O modelo foi simplificado e adaptado para o app e é distribuído sob a mesma licença{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR" target="_blank" rel="noreferrer">
              CC BY-SA 4.0
            </a>
            .
          </p>
        </section>
      </main>
    </>
  );
}

export function Welcome({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="welcome">
      <header className="topbar">
        <p className="topbar__title">Alívio</p>
      </header>
      <header className="welcome__head">
        <h1 className="welcome__title">Antes de começar</h1>
      </header>
      <main className="welcome__body">
        <p className="page__lede">
          Aqui você mostra onde dói e recebe massagens para fazer em você ou em outra pessoa. São orientações gerais
          para dores musculares comuns e não substituem um médico ou fisioterapeuta.
        </p>
        <h2 className="section-title welcome__flags">
          Não massageie e procure atendimento se houver
        </h2>
        <RedFlagList />
      </main>
      <footer className="welcome__foot">
        <button type="button" className="btn-primary" onClick={onAccept}>
          Entendi, vamos começar
        </button>
      </footer>
    </div>
  );
}
