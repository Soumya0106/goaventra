import { ExplorerPage } from "../components/ExplorerPage";
import { useState, useEffect, FormEvent } from "react";
import { motion } from "motion/react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  MessageCircle,
} from "lucide-react";
import { HandoffNotice } from "../components/HandoffNotice";
import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN, inquiryMessage, useHandoff } from "../lib/inquiry";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../components/ui/accordion";

const faqData = [
  {
    question: "What is included in the tour packages?",
    answer:
      "Our packages include accommodation, meals, transportation, sightseeing, and an experienced guide. Specific inclusions vary by package.",
  },
  {
    question: "How do I book a tour?",
    answer:
      "You can book directly through WhatsApp, call us, or fill out the inquiry form. We'll guide you through the booking process.",
  },
  {
    question: "What is your cancellation policy?",
    answer:
      "Cancellation policies vary by package. Generally, cancellations made 30+ days in advance receive full refunds minus processing fees.",
  },
  {
    question: "Do you offer customized packages?",
    answer:
      "Yes! We specialize in creating personalized itineraries based on your preferences, budget, and schedule.",
  },
];

export function ContactPage() {
  const googleMapsLocationUrl = "https://maps.app.goo.gl/1oT6voBjfTnL9AsU8";
  const googleMapsEmbedQuery =
    "Prem Tower, 75/1, Shiv Nagar, Araghar, Dalanwala, Dehradun, Uttarakhand 248001";
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const { sentUrl, send, reset } = useHandoff();

  // Inject FAQPage JSON-LD structured data for SEO
  useEffect(() => {

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqData.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "faq-jsonld";
    script.textContent = JSON.stringify(faqSchema);
    document.head.appendChild(script);

    return () => {
      const existing = document.getElementById("faq-jsonld");
      if (existing) existing.remove();
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // The fields stay filled so nothing is lost if WhatsApp did not open.
    send(inquiryMessage("New Inquiry from GoAventra Website", [
      ["Name", formData.name],
      ["Email", formData.email],
      ["Phone", formData.phone],
      ["Subject", formData.subject],
      ["Message", formData.message],
    ]));
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    reset();
  };

  return (
    <ExplorerPage variant="contact" photo="badrinath" label="Travel support"
      title="Get in" accent="touch" intro="Ask us about an itinerary, a departure or an existing booking.">

      {/* Contact Information & Form */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Information */}
            <div className="lg:col-span-1 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.42 }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <h2 className="text-2xl text-forest mb-6">
                  Contact details
                </h2>

                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-cta/15 rounded-full flex items-center justify-center">
                      <Phone className="w-6 h-6 text-ember" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-forest mb-1">
                        Phone
                      </h3>
                      <a
                        href="tel:+917457042625"
                        className="text-gray-700 hover:text-ember transition-colors block"
                      >
                        +91 7457042625
                      </a>
                      <a
                        href="tel:+917819812625"
                        className="text-gray-700 hover:text-ember transition-colors block"
                      >
                        +91 7819812625
                      </a>
                      <p className="text-sm text-gray-500 mt-1">
                        Mon-Sat: 9 AM - 8 PM
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-cta/15 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-ember" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-forest mb-1">
                        WhatsApp
                      </h3>
                      <a
                        href="https://wa.me/917819812625"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-700 hover:text-ember transition-colors"
                      >
                        +91 7819812625
                      </a>
                      <p className="text-sm text-gray-500 mt-1">
                        Quick response during business hours
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-cta/15 rounded-full flex items-center justify-center">
                      <Mail className="w-6 h-6 text-ember" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-forest mb-1">
                        Email
                      </h3>
                      <a
                        href="mailto:booking@goaventra.com"
                        className="text-gray-700 hover:text-ember transition-colors break-all"
                      >
                        booking@goaventra.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-cta/15 rounded-full flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-ember" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-forest mb-1">
                        Location
                      </h3>
                      <div className="mb-2">
                        <span className="text-gray-700 font-medium text-sm">Head Office</span>
                        <p className="text-gray-600 text-sm">Dehradun, Uttarakhand</p>
                      </div>
                      <div>
                        <span className="text-gray-700 font-medium text-sm">Branch Offices</span>
                        <p className="text-gray-600 text-sm">Noida, Uttar Pradesh</p>
                        <p className="text-gray-600 text-sm">Haridwar, Uttarakhand</p>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        Serving clients across India
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-cta/15 rounded-full flex items-center justify-center">
                      <Clock className="w-6 h-6 text-ember" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-forest mb-1">
                        Business Hours
                      </h3>
                      <p className="text-gray-700">
                        Monday - Saturday
                      </p>
                      <p className="text-sm text-gray-500">
                        9:00 AM - 8:00 PM IST
                      </p>
                      <p className="text-sm text-gray-500">
                        Sunday: By Appointment
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* WhatsApp Quick Contact */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.42, delay: 0.2 }}
                className="bg-[#12605e] rounded-2xl p-6 text-white shadow-sm"
              >
                <svg
                  className="w-12 h-12 mb-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>

                <h3 className="text-xl mb-2">Quick Connect</h3>
                <p className="mb-4">
                  Get instant response on WhatsApp
                </p>
                <a
                  href="https://wa.me/917819812625"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-white text-[#0f6b33] font-semibold py-3 rounded-lg text-center hover:bg-gray-100 transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </motion.div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.42 }}
                className="bg-white rounded-2xl p-8 shadow-sm"
              >
                <h2 className="text-3xl text-forest mb-2">
                  Send Us a Message
                </h2>
                <p className="text-gray-600 mb-8">
                  Fill out the form below and we'll get back to
                  you as soon as possible
                </p>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-gray-700 mb-2"
                      >
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        autoComplete="name"
                        pattern={NAME_PATTERN}
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-gray-700 mb-2"
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition"
                        placeholder="john@example.com (Optional)"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-gray-700 mb-2"
                      >
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        inputMode="tel"
                        autoComplete="tel"
                        pattern={PHONE_PATTERN}
                        title={PHONE_HINT}
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-gray-700 mb-2"
                      >
                        Subject *
                      </label>
                      <select
                        id="subject"
                        name="subject"
                        required
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition"
                      >
                        <option value="">
                          Select a subject
                        </option>
                        <option value="Chardham">
                          Chardham
                        </option>
                        <option value="group-tour">
                          Group Tour Inquiry
                        </option>
                        <option value="corporate">
                          Corporate Trip
                        </option>
                        <option value="custom">
                          Custom Package
                        </option>
                        <option value="general">
                          General Inquiry
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-gray-700 mb-2"
                    >
                      Your Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition resize-none"
                      placeholder="Tell us about your travel plans, dates, number of people, and any specific requirements..."
                    />
                  </div>

                  {sentUrl && <HandoffNotice url={sentUrl} />}

                  <button
                    type="submit"
                    className="w-full bg-cta text-ink h-16 rounded-full hover:bg-cta-hover transition-colors flex items-center justify-center text-lg group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue to WhatsApp
                    <Send className="ml-2 w-5 h-5" />
                  </button>

                  <p className="text-sm text-gray-500 text-center">
                    By submitting this form, you agree to be
                    contacted by GoAventra regarding your
                    inquiry
                  </p>
                </form>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="text-center mb-8"
          >
            <div className="mb-12 p-6 bg-blue-50 rounded-2xl border border-blue-100 inline-block">
              <p className="text-forest text-lg font-medium">
                For business inquiries, message us on WhatsApp:{" "}
                <a
                  href="https://wa.me/917819812625"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ember underline ml-1"
                >
                  +91 7819812625
                </a>
              </p>
            </div>
            
            <h2 className="text-3xl md:text-4xl text-forest mb-4">
              Find Us
            </h2>
            <p className="text-xl text-gray-600">
              We're based in Dehradun, Uttarakhand
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42, delay: 0.2 }}
            className="rounded-2xl overflow-hidden shadow-sm border border-gray-200"
          >
            <div className="h-96">
              <iframe
                title="GoAventra location map"
                src={`https://www.google.com/maps?output=embed&q=${encodeURIComponent(googleMapsEmbedQuery)}`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="bg-white px-5 py-4 border-t border-gray-200">
              <a
                href={googleMapsLocationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-forest hover:text-ember transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Open exact location in Google Maps
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-[#f3f1ea]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl text-forest mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600">
              Quick answers to common questions
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
          >
            <Accordion
              type="single"
              collapsible
              className="space-y-4"
            >
              {faqData.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="bg-white rounded-xl shadow-md border-none px-6"
                >
                  <AccordionTrigger className="text-lg text-forest font-semibold hover:no-underline py-5">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 text-base">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>
    </ExplorerPage>
  );
}
