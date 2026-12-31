import { jsPDF } from "jspdf";
import { logo as logoUrl } from "./images";
import { packageTitleToSlug, stripPackageTitleSuffix } from "../data/packageRouting";
import { upcomingDepartures } from "../data/departures";
import { isBrochureOnly, isInternational, perPerson, priceVaries, startingPrice, type Trip } from "./catalog";
import { quotesPrice, tripFacts } from "./tripFacts";
import { whatsappUrl } from "./whatsapp";

const PAGE = { width: 210, height: 297, margin: 16, bottom: 278 };
const TEXT_WIDTH = PAGE.width - PAGE.margin * 2;
const TEAL = "#063d3b";
const INK = "#192d2b";
const MUTED = "#566966";
const ORANGE = "#c8481f";

/** The built-in PDF fonts only cover Latin-1, so other characters are replaced. */
const plain = (text: string) =>
  text
    .replace(/₹\s*/g, "INR ")
    .replace(/\bRs\.?\s+(?=\d)/g, "INR ")
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "to")
    .replace(/[^\x20-\xff\n]/g, "");

const money = (amount: number) => "INR " + amount.toLocaleString("en-IN");

/** Loads and shrinks a picture. Returns null if it cannot be used, and the PDF leaves it out. */
function picture(src: string, width: number, height: number | null, type: "image/jpeg" | "image/png") {
  return new Promise<{ data: string; ratio: number } | null>((resolve) => {
    const image = new Image();
    const give = (value: { data: string; ratio: number } | null) => {
      window.clearTimeout(timer);
      resolve(value);
    };
    const timer = window.setTimeout(() => give(null), 8000);
    image.crossOrigin = "anonymous";
    image.onerror = () => give(null);
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height ?? Math.round((width * image.naturalHeight) / image.naturalWidth);
        const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
        const drawn = { width: image.naturalWidth * scale, height: image.naturalHeight * scale };
        canvas.getContext("2d")!.drawImage(image, (canvas.width - drawn.width) / 2, (canvas.height - drawn.height) / 2, drawn.width, drawn.height);
        give({ data: canvas.toDataURL(type, 0.8), ratio: canvas.height / canvas.width });
      } catch {
        give(null);
      }
    };
    image.src = src;
  });
}

export async function buildItinerary(trip: Trip, travellers?: number) {
  const facts = tripFacts(trip);
  const { details } = facts;
  const title = plain(stripPackageTitleSuffix(trip.title));
  const [logo, hero] = await Promise.all([
    picture(logoUrl, 320, null, "image/png"),
    picture(trip.image, 1400, 500, "image/jpeg"),
  ]);

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title: `${title} - GoAventra itinerary`, author: "GoAventra" });
  let y = PAGE.margin;

  const style = (size: number, color = INK, font: "helvetica" | "times" = "helvetica", weight = "normal") => {
    doc.setFont(font, weight).setFontSize(size).setTextColor(color);
  };
  const ensure = (height: number) => {
    if (y + height <= PAGE.bottom) return;
    doc.addPage();
    y = PAGE.margin + 4;
  };
  const lines = (text: string, width = TEXT_WIDTH): string[] => doc.splitTextToSize(plain(text), width);
  const paragraph = (text: string, size = 10.5, color = INK, indent = 0) => {
    style(size, color);
    const step = size * 0.5;
    for (const line of lines(text, TEXT_WIDTH - indent)) {
      ensure(step);
      doc.text(line, PAGE.margin + indent, y);
      y += step;
    }
  };
  const heading = (text: string) => {
    ensure(28); // keep a heading with the text that follows it
    y += 5;
    style(16, TEAL, "times");
    doc.text(text, PAGE.margin, y);
    y += 2.5;
    doc.setDrawColor(ORANGE).setLineWidth(0.7).line(PAGE.margin, y, PAGE.margin + 14, y);
    y += 6;
  };
  const bullets = (items: string[]) => {
    for (const item of items) {
      style(10.5);
      ensure(lines(item, TEXT_WIDTH - 6).length * 5.25);
      doc.setFillColor(ORANGE).circle(PAGE.margin + 1.2, y - 1.3, 0.8, "F");
      paragraph(item, 10.5, INK, 6);
      y += 1;
    }
  };

  // Header
  doc.setFillColor(TEAL).rect(0, 0, PAGE.width, 4, "F");
  if (logo) doc.addImage(logo.data, "PNG", PAGE.margin, 8, 22 / logo.ratio > 50 ? 50 : 22 / logo.ratio, 22 / logo.ratio > 50 ? 50 * logo.ratio : 22);
  style(10, MUTED);
  doc.text("Trip itinerary", PAGE.width - PAGE.margin, 16, { align: "right" });
  doc.text("GoAventra", PAGE.width - PAGE.margin, 21, { align: "right" });
  y = 36;
  if (hero) {
    const height = TEXT_WIDTH * hero.ratio;
    doc.addImage(hero.data, "JPEG", PAGE.margin, y, TEXT_WIDTH, height);
    y += height + 10;
  }
  style(22, TEAL, "times");
  for (const line of lines(title)) {
    doc.text(line, PAGE.margin, y);
    y += 9;
  }
  paragraph(trip.location, 11, MUTED);
  y += 4;

  // Key facts
  const from = startingPrice(trip);
  const solo = perPerson(trip, 1);
  const departures = upcomingDepartures(packageTitleToSlug(trip.title));
  const rows: Array<[string, string]> = [
    ["Duration", trip.duration],
    ["Group size", trip.groupSize],
    ["Pickup", facts.pickup],
    ["Starting price", from === null ? "On request" : `${money(from)} per person${priceVaries(trip) && solo !== null ? ` (${money(solo)} for 1 traveller)` : ""}`],
    ["Departures", departures.length ? departures.join(", ") : "On your preferred date, subject to confirmation"],
  ];
  const each = travellers ? perPerson(trip, travellers) : null;
  if (travellers && each !== null) {
    rows.push(["Your estimate", `${isBrochureOnly(trip) ? "From " : ""}${travellers} x ${money(each)} = ${money(travellers * each)}`]);
  }
  for (const [label, value] of rows) {
    style(10.5);
    const wrapped = lines(value, TEXT_WIDTH - 38);
    ensure(wrapped.length * 5.25 + 3);
    style(9.5, MUTED);
    doc.text(label.toUpperCase(), PAGE.margin, y);
    style(10.5);
    doc.text(wrapped, PAGE.margin + 38, y, { lineHeightFactor: 1.4 });
    y += wrapped.length * 5.25 + 1.5;
    doc.setDrawColor("#dfe3dd").setLineWidth(0.2).line(PAGE.margin, y - 3.5, PAGE.width - PAGE.margin, y - 3.5);
    y += 2;
  }
  style(9, MUTED);
  paragraph("Final fare depends on departure date, group size, and room sharing preference.", 9, MUTED);

  if (details) {
    heading("Highlights");
    bullets(facts.highlights);
    heading("Day by day");
    for (const day of details.itinerary) {
      const description = day.description.split(/(?<=[.!?])\s+/).filter((sentence) => !quotesPrice(sentence)).join(" ");
      style(10.5);
      ensure(lines(description).length * 5.25 + 9);
      style(11, TEAL, "helvetica", "bold");
      for (const line of lines(`${day.day}: ${day.title}`)) {
        doc.text(line, PAGE.margin, y);
        y += 5.5;
      }
      paragraph(description);
      y += 2.5;
    }
  } else {
    heading("Day by day");
    paragraph("The detailed day-by-day plan for this trip is shared when you enquire.");
  }
  heading("Inclusions");
  if (details) bullets(details.includes);
  else if (trip.inclusions?.length) {
    paragraph(`Listed for this trip: ${trip.inclusions.join(", ")}. Exact inclusions are confirmed on enquiry.`);
  } else paragraph("Confirmed on enquiry.");
  heading("Exclusions");
  if (details) bullets(details.excludes);
  else paragraph("Confirmed on enquiry.");

  const international = isInternational(trip);
  ensure(62); // keep the terms together
  heading("Booking and cancellation terms");
  bullets([
    "A minimum 50% advance is required to confirm a booking.",
    "Full payment must be made at least 7 days prior to departure. Pending payments may result in automatic cancellation of the trip.",
    international
      ? "Cancellation 30 days or more before departure: 100% refund minus 15% processing fee (airline/hotel charges may apply)."
      : "Cancellation 30 days or more before departure: 100% refund minus 10% processing fee.",
    international
      ? "Cancellation 15 to 29 days before departure: 50% refund (may vary based on airline/hotel rules)."
      : "Cancellation 15 to 29 days before departure: 50% refund.",
    "Cancellation less than 15 days before departure: no refund.",
  ]);

  // One compact box, so the contacts do not spill onto a page of their own.
  ensure(21);
  y += 3;
  doc.setFillColor("#eef4f1").roundedRect(PAGE.margin, y - 4, TEXT_WIDTH, 21, 2, 2, "F");
  y += 1.5;
  style(11, TEAL, "helvetica", "bold");
  doc.textWithLink("WhatsApp: +91 78198 12625", PAGE.margin + 5, y, {
    url: whatsappUrl(`Hi GoAventra, I have a question about ${trip.title}.`),
  });
  y += 5.5;
  style(10);
  doc.text("Phone: +91 74570 42625  |  Head office: Dehradun, Uttarakhand", PAGE.margin + 5, y);
  y += 5.5;
  style(9, MUTED);
  doc.text("This itinerary is not a booking confirmation.", PAGE.margin + 5, y);

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    style(8.5, MUTED);
    doc.text(lines(title, 130)[0], PAGE.margin, PAGE.height - 8);
    doc.text(`Page ${page} of ${pages}`, PAGE.width - PAGE.margin, PAGE.height - 8, { align: "right" });
  }
  return doc;
}

export async function downloadItinerary(trip: Trip, travellers?: number) {
  const doc = await buildItinerary(trip, travellers);
  doc.save(`goaventra-${packageTitleToSlug(trip.title)}.pdf`);
}
