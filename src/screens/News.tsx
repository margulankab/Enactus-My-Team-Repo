// "News": AI stories in the kit's reader (D-269): topics as sources with their counts, the stories as two-line rows (the source in
// strong, the title and the first words of the summary), and the reading pane with the summary, the links to every report and the
// models the story is about. Every story links its source; a story from a secondary roundup says so in its head.
import { useMemo, useState } from "react";
import { HeaderSlot, Reader, type Action, type ReaderSource } from "@kit/components";
import { useScreenFixture, type FixtureId } from "@kit/fixtures";
import { DATA_AS_OF } from "../domain/data";
import { showRecord } from "../domain/links";
import { LabLogo, ModelLogo } from "../domain/Logo";
import { STORY_NOUN, TOPICS, type Story, type Topic } from "../domain/model";
import { useNews } from "../domain/newsStore";
import { TOPIC_MEANING, glyphOf, wordOf } from "../domain/registry";
import { modelById } from "../domain/store";
import { fmt, longDay } from "../app/fmt";
import { openParam, useRoute } from "../app/router";

export const NEWS_FIXTURES: readonly FixtureId[] = ["normal", "empty", "loading", "unreachable", "rejected"];

const at = (s: Story) => new Date(`${s.date}T12:00:00Z`);
/** Stories carry a date and no time, so a row shows the day alone ("21 Dec"), never a made-up time. */
const newsFormat = { ...fmt, rowTime: (d: Date) => fmt.date(d) };

function Body({ story: s }: { story: Story }) {
  const [, go] = useRoute();
  const models = s.models.map(modelById).filter((m) => m !== undefined);
  return (
    <div className="nw-body">
      <p className="nw-meta t-meta">
        {s.lab ? <LabLogo lab={s.lab} size="sm" /> : null}
        <span>{wordOf(TOPIC_MEANING[s.topic])}</span>
        <span>{s.when ?? longDay(s.date)}</span>
        {s.reported ? <span>Reported by a roundup</span> : null}
      </p>
      <p className="nw-summary">{s.summary}</p>
      <div className="nw-sources">
        <span className="rec-field-label">Sources</span>
        <ul>
          {[[s.source, s.url] as const, ...s.more].map(([name, url]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer noopener" className="nw-link">{name}</a>
            </li>
          ))}
        </ul>
      </div>
      {models.length > 0 ? (
        <div className="nw-models">
          <span className="rec-field-label">Models in this story</span>
          <div className="nw-model-row">
            {models.map((m) => (
              <button key={m.id} type="button" className="ctl btn nw-model" data-variant="secondary" onClick={() => go(showRecord(m.id))}>
                <ModelLogo model={m} size="sm" />
                <span>{m.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function News() {
  const fixture = useScreenFixture(NEWS_FIXTURES);
  const stories = useNews();
  const [source, setSource] = useState<string>("all");
  const [query, setQuery] = useState("");
  // A link that asks for a story (links.ts, "?open=") starts on the whole list so the story is there to open.
  const [asked] = useState(() => openParam());

  const sources: ReaderSource[] = [
    { id: "all", label: wordOf("topic-all"), glyph: glyphOf("topic-all"), count: stories.length },
    ...TOPICS.map((t) => ({ id: t, label: wordOf(TOPIC_MEANING[t]), glyph: glyphOf(TOPIC_MEANING[t]), count: stories.filter((s) => s.topic === t).length })),
  ];
  const q = query.trim().toLowerCase();
  const rows = useMemo(() => {
    const list = stories.filter((s) => (source === "all" || s.topic === (source as Topic)) && (!q || `${s.title} ${s.summary} ${s.source} ${s.lab ?? ""}`.toLowerCase().includes(q)));
    if (!asked) return list;
    const i = list.findIndex((s) => s.id === asked);
    return i > 0 ? [list[i], ...list.slice(0, i), ...list.slice(i + 1)] : list;
  }, [stories, source, q, asked]);

  const actions: Action<Story>[] = useMemo(
    () => [
      { id: "source", label: "Open source report", glyph: "external", keys: "o", section: "open", applies: "one", run: (ss) => void window.open(ss[0].url, "_blank", "noopener") },
      {
        id: "copy", label: "Copy link", glyph: "link", keys: "mod+shift+c", section: "copy", applies: "one",
        run: (ss) => {
          void navigator.clipboard?.writeText(ss[0].url);
          return { message: "Link copied", toast: true };
        },
      },
    ],
    [],
  );

  const state = fixture === "loading" ? "loading" : fixture === "unreachable" ? "unreachable" : fixture === "rejected" ? "rejected" : "ready";

  return (
    <>
      <HeaderSlot slot="status">
        <span className="t-meta">Updated {longDay(DATA_AS_OF)}</span>
      </HeaderSlot>
      <Reader<Story>
        label="News"
        sources={sources}
        source={source}
        onSource={setSource}
        rows={state === "ready" ? rows : []}
        getId={(s) => s.id}
        sender={(s) => s.source}
        subject={(s) => s.title}
        preview={(s) => s.summary}
        at={at}
        query={query}
        onQuery={setQuery}
        noun={STORY_NOUN}
        actions={actions}
        actionGroup="Story"
        toolbar={["source", "copy"]}
        message={(s) => <Body story={s} />}
        openInitially
        state={state}
        empty={q || source !== "all" ? { title: "No stories match", action: { label: "Show all stories", glyph: "close", run: () => { setSource("all"); setQuery(""); } } } : { title: "No stories yet" }}
        result={{ action: { label: "Try again", glyph: "retry", run: () => undefined } }}
        format={newsFormat}
        emptyGlyph="article"
        storageKey="atlas-reader-news"
      />
    </>
  );
}
