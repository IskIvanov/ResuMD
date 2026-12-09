// pro.typ
//
// The pro theme (jsonresume-theme-pro) for print, in Typst, so export-cv can
// write a PDF without a browser. It follows the print tokens in pro's
// DESIGN.md: Source Serif 4, one column, fine section rules, 16mm × 18mm
// margins. resume.json arrives as the `resume` input, as text.

#let resume = json(bytes(sys.inputs.resume))

// ─── Tokens ──────────────────────────────────────────────────────────────────

#let text-color = rgb("#202020")
#let secondary-color = rgb("#4b4b4b")
#let rule-color = rgb("#b8b8b2")
#let separator = " · "
#let label-width = 36mm

// Typst spaces blocks from one baseline to the next line's cap height, while
// pro's CSS gaps sit between whole line boxes, so each gap adds the leading.
#let leading = 0.6em
#let gap(css-gap) = leading + css-gap

#let months = (
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
)
#let present-words = ("present", "current", "now")
#let bullet-prefix = regex("^\s*[•\-*·–—]\s+")
#let safe-link-prefixes = ("http://", "https://", "mailto:", "tel:")

#let section-titles = (
  work: "Experience",
  projects: "Projects",
  education: "Education",
  certificates: "Certifications",
  awards: "Awards",
  publications: "Publications",
  volunteer: "Volunteer Experience",
  skills: "Skills",
  languages: "Languages",
  interests: "Interests",
  references: "References",
)

// ─── Reading resume.json ─────────────────────────────────────────────────────

// A field as trimmed text, or none when it's missing, blank or not text.
#let field(record, key) = {
  if type(record) != dictionary { return none }
  let value = record.at(key, default: none)
  if type(value) == int or type(value) == float { return str(value) }
  if type(value) != str { return none }
  let trimmed = value.trim()
  if trimmed == "" { none } else { trimmed }
}

// A field's list of non-blank strings, or () when it has none.
#let texts(record, key) = {
  if type(record) != dictionary { return () }
  let values = record.at(key, default: ())
  if type(values) != array { return () }
  values
    .filter(value => type(value) == str and value.trim() != "")
    .map(value => value.trim())
}

// A field's list of objects, or () when it has none.
#let records(record, key) = {
  if type(record) != dictionary { return () }
  let values = record.at(key, default: ())
  if type(values) != array { return () }
  values.filter(value => type(value) == dictionary)
}

#let entries(key) = records(resume, key)

#let join-present(parts, by) = {
  let present = parts.filter(part => part != none)
  if present.len() == 0 { none } else { present.join(by) }
}

// ─── Dates ───────────────────────────────────────────────────────────────────

// `2021` → 2021, `2021-05` → May 2021, `2021-05-09` → 9 May 2021; anything
// else is shown as written.
#let format-date(value) = {
  let found = value.match(regex("^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$"))
  if found == none { return value }
  let (year, month, day) = found.captures
  if month == none { return year }
  let month-name = months.at(int(month) - 1, default: none)
  if month-name == none { return value }
  if day == none { return month-name + " " + year }
  str(int(day)) + " " + month-name + " " + year
}

// A start and end as one range. Only ongoing entries (work, volunteer) read
// "Present" when the end is missing.
#let date-range(record, ongoing: false) = {
  let start = field(record, "startDate")
  let end = field(record, "endDate")
  let is-present = end != none and lower(end) in present-words
  if is-present { end = none }
  if start != none and end != none {
    return format-date(start) + " – " + format-date(end)
  }
  if start != none and (is-present or ongoing) {
    return format-date(start) + " – Present"
  }
  if start != none { return "From " + format-date(start) }
  if end != none { return "Until " + format-date(end) }
  none
}

// ─── Text ────────────────────────────────────────────────────────────────────

#let safe-url(url) = {
  if url == none { return none }
  let lowered = lower(url)
  if safe-link-prefixes.any(prefix => lowered.starts-with(prefix)) { url } else { none }
}

#let without-protocol(url) = url.replace(regex("^https?://(www\.)?"), "").trim("/", at: end)

#let maybe-link(url, body) = {
  let target = safe-url(url)
  if target == none { body } else { link(target, body) }
}

// Blank lines separate paragraphs; a single newline is a line break.
#let prose(value) = {
  if value == none { return }
  let paragraphs = value.split(regex("\n\s*\n")).map(paragraph => paragraph.trim())
  for paragraph in paragraphs.filter(paragraph => paragraph != "") {
    par(paragraph.split("\n").map(line => line.trim()).join(linebreak()))
  }
}

#let secondary(body) = text(fill: secondary-color, size: 10.25pt, number-width: "tabular", body)

// ─── Components ──────────────────────────────────────────────────────────────

#let section(key, body) = {
  block(sticky: true, below: 2.5mm + 0.3em, {
    text(size: 12pt, weight: 600, section-titles.at(key))
    v(1mm + 0.3em, weak: true)
    line(length: 100%, stroke: 0.5pt + rule-color)
  })
  body
}

#let entry(
  title: none,
  url: none,
  dates: none,
  affiliation: none,
  metadata: (),
  narrative: (),
  highlights: (),
  keywords: (),
) = block(width: 100%, {
  let heading-parts = ()
  if title != none or dates != none {
    heading-parts.push(block(sticky: true, breakable: false, grid(
      columns: (1fr, auto),
      column-gutter: 4mm,
      text(weight: 600, maybe-link(url, title)),
      if dates != none { secondary(dates) },
    )))
  }
  let affiliation-line = join-present(metadata, separator)
  if affiliation != none or affiliation-line != none {
    heading-parts.push(block(sticky: true, breakable: false, {
      if affiliation != none { text(size: 10.5pt, style: "italic", affiliation) }
      if affiliation != none and affiliation-line != none { secondary(separator) }
      if affiliation-line != none { secondary(affiliation-line) }
    }))
  }
  stack(spacing: gap(0.5mm), ..heading-parts)
  let body-parts = narrative.filter(part => part != none).map(prose)
  if highlights.len() > 0 {
    body-parts.push(list(
      spacing: gap(0.75mm),
      ..highlights.map(highlight => highlight.replace(bullet-prefix, "")),
    ))
  }
  if keywords.len() > 0 { body-parts.push(secondary(keywords.join(separator))) }
  if body-parts.len() > 0 {
    v(gap(1.5mm), weak: true)
    stack(spacing: gap(1.5mm), ..body-parts)
  }
})

#let entry-list(items) = stack(spacing: gap(4mm), ..items)

#let taxonomy(rows) = grid(
  columns: (label-width, 1fr),
  column-gutter: 4mm,
  row-gutter: gap(1.5mm),
  ..rows.map(((label, values)) => (
    if label != none { text(weight: 600, label) },
    values,
  )).flatten(),
)

// ─── Sections ────────────────────────────────────────────────────────────────

#let render-work() = entry-list(entries("work").map(job => entry(
  title: if field(job, "position") != none { field(job, "position") } else { field(job, "name") },
  dates: date-range(job, ongoing: true),
  affiliation: if field(job, "position") != none { maybe-link(field(job, "url"), field(job, "name")) },
  metadata: (field(job, "location"),),
  narrative: (field(job, "description"), field(job, "summary")),
  highlights: texts(job, "highlights"),
  keywords: texts(job, "keywords"),
)))

#let render-projects() = entry-list(entries("projects").map(project => {
  let description = field(project, "description")
  let summary = field(project, "summary")
  entry(
    title: field(project, "name"),
    url: field(project, "url"),
    dates: date-range(project),
    affiliation: field(project, "entity"),
    metadata: (join-present(texts(project, "roles"), ", "), field(project, "type")),
    narrative: if summary == none or summary == description { (description,) } else { (summary, description) },
    highlights: texts(project, "highlights"),
    keywords: texts(project, "keywords"),
  )
}))

#let render-education() = entry-list(entries("education").map(school => {
  let study = join-present((field(school, "studyType"), field(school, "area")), ", ")
  let score = field(school, "score")
  entry(
    title: if field(school, "institution") != none { field(school, "institution") } else { study },
    url: field(school, "url"),
    dates: date-range(school),
    affiliation: if field(school, "institution") != none { study },
    metadata: (field(school, "location"), if score != none { "Score " + score }),
    narrative: (field(school, "summary"),),
    highlights: texts(school, "courses"),
  )
}))

#let render-certificates() = entry-list(entries("certificates").map(certificate => entry(
  title: field(certificate, "name"),
  url: field(certificate, "url"),
  dates: if field(certificate, "date") != none { format-date(field(certificate, "date")) },
  affiliation: field(certificate, "issuer"),
  narrative: (field(certificate, "summary"),),
)))

#let render-awards() = entry-list(entries("awards").map(award => entry(
  title: field(award, "title"),
  dates: if field(award, "date") != none { format-date(field(award, "date")) },
  affiliation: field(award, "awarder"),
  narrative: (field(award, "summary"),),
)))

#let render-publications() = entry-list(entries("publications").map(publication => entry(
  title: field(publication, "name"),
  url: field(publication, "url"),
  dates: if field(publication, "releaseDate") != none { format-date(field(publication, "releaseDate")) },
  affiliation: field(publication, "publisher"),
  narrative: (field(publication, "summary"),),
)))

#let render-volunteer() = entry-list(entries("volunteer").map(role => entry(
  title: if field(role, "position") != none { field(role, "position") } else { field(role, "organization") },
  dates: date-range(role, ongoing: true),
  affiliation: if field(role, "position") != none { maybe-link(field(role, "url"), field(role, "organization")) },
  metadata: (field(role, "location"),),
  narrative: (field(role, "summary"),),
  highlights: texts(role, "highlights"),
)))

#let render-skills() = taxonomy(entries("skills").map(skill => (
  field(skill, "name"),
  join-present((
    join-present(texts(skill, "keywords"), ", "),
    if field(skill, "level") != none { secondary(field(skill, "level")) },
  ), separator),
)))

#let render-languages() = taxonomy(entries("languages").map(language => (
  field(language, "language"),
  field(language, "fluency"),
)))

#let render-interests() = taxonomy(entries("interests").map(interest => (
  field(interest, "name"),
  join-present(texts(interest, "keywords"), ", "),
)))

#let render-references() = entry-list(entries("references").map(reference => entry(
  title: field(reference, "name"),
  affiliation: field(reference, "relationship"),
  metadata: (field(reference, "organization"),),
  narrative: (field(reference, "reference"),),
)))

#let renderers = (
  work: render-work,
  projects: render-projects,
  education: render-education,
  certificates: render-certificates,
  awards: render-awards,
  publications: render-publications,
  volunteer: render-volunteer,
  skills: render-skills,
  languages: render-languages,
  interests: render-interests,
  references: render-references,
)

// Sections named in meta.pro.sectionOrder come first; the rest follow in
// pro's default order.
#let section-order = {
  let meta = resume.at("meta", default: (:))
  let settings = if type(meta) == dictionary { meta.at("pro", default: (:)) } else { (:) }
  let chosen = texts(settings, "sectionOrder").filter(key => key in renderers)
  chosen + renderers.keys().filter(key => key not in chosen)
}

// ─── Document ────────────────────────────────────────────────────────────────

#let basics = resume.at("basics", default: (:))
#let name = field(basics, "name")

#set document(
  title: if name != none { name } else { "Resume" },
  author: if name != none { name } else { () },
)
#set page(margin: (x: 18mm, y: 16mm))
#set text(font: "Source Serif 4", size: 11pt, fill: text-color, lang: "en")
#set par(leading: leading, spacing: gap(2mm))
#set list(indent: 0mm, body-indent: 2mm, marker: [•])

#block(breakable: false, width: 100%, align(center, {
  if name != none { text(size: 25pt, weight: 600, name) }
  let label = field(basics, "label")
  if label != none {
    v(3mm, weak: true)
    block(text(size: 11pt, label))
  }
  let location = basics.at("location", default: (:))
  let primary-contacts = (
    join-present(("city", "region", "countryCode").map(key => field(location, key)), ", "),
    if field(basics, "email") != none {
      link("mailto:" + field(basics, "email"), field(basics, "email"))
    },
    if field(basics, "phone") != none {
      link("tel:" + field(basics, "phone").replace(regex("\(0\)|[^+\d]"), ""), field(basics, "phone"))
    },
  )
  let secondary-contacts = (
    if safe-url(field(basics, "url")) != none {
      link(field(basics, "url"), without-protocol(field(basics, "url")))
    },
    ..records(basics, "profiles").map(profile => {
      let url = safe-url(field(profile, "url"))
      if url != none { link(url, without-protocol(url)) } else {
        join-present((field(profile, "network"), field(profile, "username")), ": ")
      }
    }),
  )
  for contacts in (primary-contacts, secondary-contacts) {
    let shown = contacts.filter(contact => contact != none)
    if shown.len() > 0 {
      v(gap(1mm), weak: true)
      block(secondary(shown.join(separator)))
    }
  }
}))

#v(gap(6mm), weak: true)
#prose(field(basics, "summary"))

#for key in section-order {
  let body = renderers.at(key)()
  if entries(key).len() > 0 {
    v(gap(6mm), weak: true)
    section(key, body)
  }
}
