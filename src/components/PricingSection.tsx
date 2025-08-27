import { Button } from "@/components/ui/button";
import { CheckCircle, Star } from "lucide-react";

const PricingSection = () => {
  const plans = [
    {
      name: "Hobbyist",
      price: "Gratuit",
      description: "Pour débuter avec vos premières plantes",
      features: [
        "5 plantes maximum",
        "Rappels de base",
        "Chat IA limité (10 questions/mois)",
        "Suivi automatisé et rappels intelligents",
        "Support communautaire"
      ],
      cta: "Commencer gratuitement",
      variant: "outline" as const,
      popular: false
    },
    {
      name: "Plant Parent",
      price: "12€",
      period: "/mois",
      description: "Pour les passionnés sérieux",
      features: [
        "Plantes illimitées",
        "IA expert illimitée",
        "Analytics avancés",
        "Notifications multi-canaux",
        "Export données",
        "Support prioritaire",
        "Intégrations météo",
        "Calendrier intelligent"
      ],
      cta: "Essayer 30 jours gratuit",
      variant: "hero" as const,
      popular: true
    }
  ];

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Choisissez votre plan
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Commencez gratuitement, évoluez quand vous êtes prêt
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-card border-2 rounded-2xl p-8 transition-all duration-300 hover:shadow-xl ${
                plan.popular 
                  ? "border-primary shadow-lg scale-105" 
                  : "border-border hover:border-primary/30"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                    <Star className="w-4 h-4" />
                    <span>Plus populaire</span>
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-card-foreground mb-2">
                  {plan.name}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-card-foreground">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-muted-foreground ml-1">
                      {plan.period}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-success mt-0.5 shrink-0" />
                    <span className="text-card-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <Button variant={plan.variant} className="w-full" size="lg">
                {plan.cta}
              </Button>

              {plan.name === "Plant Parent" && (
                <p className="text-center text-sm text-muted-foreground mt-3">
                  30 jours satisfait ou remboursé
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">
            Besoin d'une solution personnalisée pour votre entreprise ?
          </p>
          <Button variant="ghost">
            Contactez-nous pour un plan entreprise
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;