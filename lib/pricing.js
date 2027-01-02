// Proposed Heart2Home packages. Change prices here; the pricing page reads this file.
// Amounts are Canadian dollars. Checkout is not connected yet.

export const pricing = {
  families: [
    {
      id: "family-free",
      monthlyCad: 0,
      billedCad: 0,
      period: "month",
      popular: false,
      name: { en: "Free", fr: "Gratuit" },
      features: {
        en: [
          "Browse worker profiles",
          "Post 1 job",
          "Limited contact with workers",
          "Receive applications",
        ],
        fr: [
          "Parcourir les profils de travailleurs",
          "Publier 1 emploi",
          "Contact limité avec les travailleurs",
          "Recevoir des candidatures",
        ],
      },
    },
    {
      id: "family-standard",
      monthlyCad: 19,
      billedCad: 19,
      period: "month",
      popular: false,
      name: { en: "Standard", fr: "Standard" },
      features: {
        en: [
          "Everything in Free",
          "Unlimited job posts",
          "Unlimited messaging",
          "Review and manage applicants",
        ],
        fr: [
          "Tout ce qui est inclus dans Gratuit",
          "Publication d’emplois illimitée",
          "Messagerie illimitée",
          "Examiner et gérer les candidatures",
        ],
      },
    },
    {
      id: "family-premium",
      monthlyCad: 29,
      billedCad: 29,
      period: "month",
      popular: true,
      name: { en: "Premium", fr: "Premium" },
      features: {
        en: [
          "Everything in Standard",
          "Featured job posts",
          "Priority support",
          "Unlimited contact and messaging",
        ],
        fr: [
          "Tout ce qui est inclus dans Standard",
          "Emplois mis en vedette",
          "Soutien prioritaire",
          "Contact et messagerie illimités",
        ],
      },
    },
    {
      id: "family-quarter",
      monthlyCad: 23,
      billedCad: 69,
      period: "quarter",
      popular: false,
      name: { en: "3 months", fr: "3 mois" },
      features: {
        en: [
          "Same access as Premium",
          "One payment of $69 for 3 months",
          "Works out to $23 a month",
          "Featured job posts and priority support",
        ],
        fr: [
          "Même accès que Premium",
          "Un seul paiement de 69 $ pour 3 mois",
          "Soit 23 $ par mois",
          "Emplois en vedette et soutien prioritaire",
        ],
      },
    },
  ],
  workers: [
    {
      id: "worker-free",
      monthlyCad: 0,
      billedCad: 0,
      period: "month",
      popular: false,
      name: { en: "Free", fr: "Gratuit" },
      features: {
        en: [
          "Basic worker profile",
          "Browse open jobs",
          "Apply to jobs",
          "Reply to family invitations",
        ],
        fr: [
          "Profil de travailleur de base",
          "Parcourir les emplois ouverts",
          "Postuler aux emplois",
          "Répondre aux invitations des familles",
        ],
      },
    },
    {
      id: "worker-pro",
      monthlyCad: 12,
      billedCad: 12,
      period: "month",
      popular: true,
      name: { en: "Pro", fr: "Pro" },
      features: {
        en: [
          "Everything in Free",
          "Featured or boosted profile",
          "Unlimited applications",
          "See who viewed your profile",
        ],
        fr: [
          "Tout ce qui est inclus dans Gratuit",
          "Profil mis en vedette",
          "Candidatures illimitées",
          "Voir qui a consulté votre profil",
        ],
      },
    },
    {
      id: "worker-quarter",
      monthlyCad: 10,
      billedCad: 30,
      period: "quarter",
      popular: false,
      name: { en: "Pro, 3 months", fr: "Pro, 3 mois" },
      features: {
        en: [
          "Same access as Pro",
          "One payment of $30 for 3 months",
          "Works out to $10 a month",
          "Featured profile and profile views",
        ],
        fr: [
          "Même accès que Pro",
          "Un seul paiement de 30 $ pour 3 mois",
          "Soit 10 $ par mois",
          "Profil en vedette et consultations du profil",
        ],
      },
    },
  ],
};
