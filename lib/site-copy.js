export const emailAddress = "info@pybim.com";

export const BUSINESS_EMAILS = {
  en: "info@pybim.com",
  it: "info@pybim.it",
  de: "info@pybim.com",
};

export function getBusinessEmail(locale) {
  return BUSINESS_EMAILS[locale] || emailAddress;
}

export const siteMetadata = {
  titles: {
    en: "pyBIM | BIM Engineering & Revit Automation Services",
    it: "pyBIM | Servizi di Ingegneria BIM & Automazione Revit",
    de: "pyBIM | BIM-Engineering & Revit-Automatisierungsdienste"
  },
  descriptions: {
    en: "pyBIM supports AEC engineering teams with BIM workflows, Revit automation, structured model information and technical coordination. Explore our current services and development roadmap.",
    it: "pyBIM supporta i team AEC con flussi di lavoro BIM, automazione Revit, gestione informativa del modello e coordinamento tecnico. Scopri i nostri servizi e la roadmap.",
    de: "pyBIM unterstützt AEC-Teams mit BIM-Workflows, Revit-Automatisierung, strukturierten Modellinformationen und technischer Koordination. Entdecken Sie unsere Leistungen und Roadmap."
  },
  ogDescriptions: {
    en: "pyBIM supports AEC engineering teams with BIM workflows, Revit automation, structured model information and technical coordination.",
    it: "pyBIM supporta i team AEC con flussi di lavoro BIM, automazione Revit, gestione informativa del modello e coordinamento tecnico.",
    de: "pyBIM unterstützt AEC-Teams mit BIM-Workflows, Revit-Automatisierung, strukturierten Modellinformationen und technischer Koordination."
  },
  organizationDescription: "pyBIM provides BIM Specialist engineering services—architectural, structural, and MEP modeling, multidisciplinary coordination, QA/QC, Scan-to-BIM, CAD-to-BIM, computational design, and Revit automation—for architecture, engineering, and construction (AEC) teams, alongside ongoing internal R&D into connected BIM automation."
};

export const routeMetadata = {
  services: {
    titles: {
      en: "Services",
      it: "Servizi",
      de: "Dienstleistungen"
    },
    descriptions: {
      en: "Explore pyBIM's specialized BIM execution, custom Revit API plugins, computational design, and Python-driven automation services for AEC teams.",
      it: "Scopri i servizi di ingegneria BIM di pyBIM: plugin personalizzati Revit API, automazione Python, computational design e coordinamento informativo.",
      de: "Entdecken Sie die BIM-Dienstleistungen von pyBIM: maßgeschneiderte Revit-API-Plugins, Python-Automatisierung, Computational Design und technische Koordination."
    }
  },
  about: {
    titles: {
      en: "About Us",
      it: "Chi siamo",
      de: "Über uns"
    },
    descriptions: {
      en: "Learn about pyBIM's engineering lab in Padova, our manifesto, specialized BIM software stack, and technical approach to AEC automation.",
      it: "Scopri il laboratorio di ingegneria pyBIM a Padova: il nostro manifesto, lo stack tecnologico per il BIM e l'approccio ingegneristico all'automazione AEC.",
      de: "Erfahren Sie mehr über das pyBIM-Ingenieurlabor in Padua: unser Manifest, unseren BIM-Technologie-Stack und unseren Ansatz zur AEC-Automatisierung."
    }
  },
  contact: {
    titles: {
      en: "Contact Us",
      it: "Contatti",
      de: "Kontakt"
    },
    descriptions: {
      en: "Connect with pyBIM's BIM engineering and development team in Padova for technical audits, custom plugin development, and workflow automation.",
      it: "Contatta il team di sviluppo e ingegneria BIM di pyBIM a Padova per audit tecnici, sviluppo di plugin su misura e automazione dei flussi di lavoro.",
      de: "Kontaktieren Sie das BIM-Entwicklungsteam von pyBIM in Padua für technische Audits, Plugin-Entwicklung und Workflow-Automatisierung."
    }
  },
  careers: {
    titles: {
      en: "Careers",
      it: "Lavora con noi",
      de: "Karriere"
    },
    descriptions: {
      en: "Explore open engineering and BIM opportunities at pyBIM's R&D hub in Padova, working on Revit automation, computational design, and software development.",
      it: "Esplora le opportunità di collaborazione e lavoro in pyBIM a Padova: modellazione BIM, automazione Revit, computational design e sviluppo software.",
      de: "Entdecken Sie Karrieremöglichkeiten bei pyBIM in Padua in den Bereichen BIM-Modellierung, Revit-Automatisierung, Computational Design und Softwareentwicklung."
    }
  },
  security: {
    titles: {
      en: "Engineering Data Security & R&D Architecture",
      it: "Sicurezza Dati Ingegneristici & Architettura R&S",
      de: "Engineering-Datensicherheit & F&E-Architektur"
    }
  },
  privacy: {
    titles: {
      en: "Privacy Policy",
      it: "Informativa sulla Privacy",
      de: "Datenschutzrichtlinie"
    }
  },
  cookie: {
    titles: {
      en: "Cookie Policy",
      it: "Informativa sui Cookie",
      de: "Cookie-Richtlinie"
    }
  },
  terms: {
    titles: {
      en: "Terms & Conditions",
      it: "Termini e Condizioni",
      de: "Allgemeine Geschäftsbedingungen"
    }
  },
  education: {
    titles: {
      en: "Education & Training — Coming Soon",
      it: "Formazione e Risorse BIM — Prossimamente",
      de: "BIM-Wissen und Weiterbildung — Demnächst verfügbar"
    },
    descriptions: {
      en: "We're preparing practical BIM learning resources, engineering insights, and workflow guides. Coming soon.",
      it: "Stiamo preparando risorse formative BIM, approfondimenti tecnici e guide pratiche ai workflow. Prossimamente.",
      de: "Wir bereiten praxisnahe BIM-Lernressourcen, technische Einblicke und Workflow-Leitfäden vor. Demnächst verfügbar."
    }
  },
  successStories: {
    titles: {
      en: "Success Stories — In Preparation",
      it: "Casi di Successo — In Preparazione",
      de: "Erfolgsgeschichten — In Vorbereitung"
    },
    descriptions: {
      en: "We're preparing a selection of BIM engineering work, project case studies, and client perspectives for publication once the relevant material has been reviewed and approved.",
      it: "Stiamo preparando una selezione di progetti BIM, case study e testimonianze dei clienti per la pubblicazione, non appena il materiale sarà stato verificato e approvato.",
      de: "Wir bereiten eine Auswahl an BIM-Engineering-Projekten, Fallstudien und Kundenperspektiven für die Veröffentlichung vor, sobald die entsprechenden Unterlagen geprüft und freigegeben sind."
    }
  },
  notFound: {
    titles: {
      en: "404 - Page Not Found",
      it: "404 - Pagina Non Trovata",
      de: "404 - Seite Nicht Gefunden"
    }
  }
};