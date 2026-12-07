import { Provenance } from '../components/Provenance';
import { LINKS } from '../content/links';
import type { PublicEvidence } from '../evidence/public';
import { ACTOR_LABEL } from './copy.ru';
import { resolveHref } from './Inline';
import { MEASURED, OVERVIEW, LOOP, ROLES, STORIES } from './overview.ru';
import styles from './Workflow.module.css';

/** «За минуту»: roles, the loop, three recorded stories and real counts. */
export function Overview({ evidence }: { evidence: PublicEvidence }) {
  const { sessions, aggregates: agg } = evidence;
  const ids = new Set(sessions.map((s) => s.id));
  const count = (actor: string) =>
    sessions.filter((s) => s.actor === actor).length;
  const reviews = sessions.filter((s) => s.phase === 'testing').length;
  const stories = STORIES.filter((story) =>
    story.steps.every((step) => ids.has(step.session)),
  );
  const facts: [string, number][] = [
    [OVERVIEW.facts.sessions, agg.sessionCount],
    [OVERVIEW.facts.reviews, reviews],
    [OVERVIEW.facts.aiErrors, agg.aiErrorCount],
    [OVERVIEW.facts.decisions, evidence.decisions.length],
  ];
  const measured = ids.has(MEASURED.session);

  return (
    <section className={styles.overview} aria-labelledby="overview">
      <p className={styles.kicker}>{OVERVIEW.eyebrow}</p>
      <h2 id="overview" className={styles.overviewTitle}>
        {OVERVIEW.title}
      </h2>
      <p className={styles.lead}>{OVERVIEW.lead}</p>

      <h3 className={styles.h3}>{OVERVIEW.rolesTitle}</h3>
      <ul className={styles.roles}>
        {ROLES.filter(
          (role) =>
            count(role.actor) > 0 ||
            (role.actor === 'me' && agg.myChangeCount > 0),
        ).map((role) => (
          <li key={role.actor} className={styles.role} data-actor={role.actor}>
            <p className={styles.roleName}>{ACTOR_LABEL[role.actor]}</p>
            <h4 className={styles.roleTitle}>{role.title}</h4>
            <p>{role.did}</p>
            {role.note ? <p className={styles.roleNote}>{role.note}</p> : null}
            <p className={styles.roleCount}>
              {role.actor === 'me'
                ? OVERVIEW.ownerEntries(agg.myChangeCount)
                : OVERVIEW.sessionsOf(count(role.actor))}
            </p>
          </li>
        ))}
      </ul>

      <h3 className={styles.h3}>{OVERVIEW.loopTitle}</h3>
      <ol className={styles.loop}>
        {LOOP.map((step, i) => (
          <li key={step.title} className={styles.loopStep}>
            <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.loopWho}>{step.who}</span>
            <strong>{step.title}</strong>
            <span className={styles.loopText}>{step.text}</span>
          </li>
        ))}
      </ol>

      {stories.length ? (
        <>
          <h3 className={styles.h3}>{OVERVIEW.storiesTitle}</h3>
          <p className={styles.muted}>{OVERVIEW.storiesNote}</p>
          <div className={styles.stories}>
            {stories.map((story) => {
              const source = story.source && resolveHref(story.source.path);
              const commits = story.steps.flatMap((s) =>
                s.commit ? [s.commit] : [],
              );
              return (
                <article
                  key={story.id}
                  className={styles.story}
                  aria-labelledby={`story-${story.id}`}
                >
                  <p className={styles.storyKicker}>{story.kicker}</p>
                  <h4 id={`story-${story.id}`} className={styles.storyTitle}>
                    {story.title}
                  </h4>
                  <ol className={styles.storySteps}>
                    {story.steps.map((step, i) => (
                      <li key={i} data-actor={step.actor}>
                        <span className={styles.storyMeta}>
                          {ACTOR_LABEL[step.actor]} · {step.session.slice(-5)}
                        </span>
                        <span>{step.text}</span>
                      </li>
                    ))}
                  </ol>
                  {story.note ? (
                    <p className={styles.storyNote}>{story.note}</p>
                  ) : null}
                  <footer className={styles.receiptFooter}>
                    <Provenance kind="real" />
                    {LINKS.github
                      ? commits.map((sha) => (
                          <a
                            key={sha}
                            className={styles.linkTarget}
                            href={`${LINKS.github}/commit/${sha}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Коммит <code>{sha}</code>
                          </a>
                        ))
                      : null}
                    {source ? (
                      <a
                        className={styles.linkTarget}
                        href={source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {story.source!.label}
                      </a>
                    ) : null}
                  </footer>
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      <h3 className={styles.h3}>{OVERVIEW.factsTitle}</h3>
      <dl className={styles.facts}>
        {facts.map(([name, value]) => (
          <div key={name} className={styles.fact}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        {measured ? (
          <div className={`${styles.fact} ${styles.factWide}`}>
            <dt>
              <Provenance kind="measured" className={styles.factBadge} />{' '}
              {MEASURED.label}
            </dt>
            <dd>{MEASURED.value}</dd>
          </div>
        ) : null}
      </dl>
      <p className={styles.muted}>{OVERVIEW.unknown}</p>
    </section>
  );
}
