import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Star, Crown, Zap, Shield } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);
  const plans = [{
    name: "Hobbyist",
    price: "Gratuit",
    yearlyPrice: "Gratuit",
    description: "Parfait pour débuter votre aventure jardinage",
    features: ["5 plantes maximum", "Rappels de base par email", "Chat IA limité (10 questions/mois)", "Suivi automatisé des soins", "Support communautaire", "Accès mobile"],
    cta: "Commencer gratuitement",
    variant: "outline" as const,
    popular: false,
    icon: <Crown className="w-6 h-6" />
  }, {
    name: "Plant Parent",
    price: "12€",
    yearlyPrice: "120€",
    period: isYearly ? "/an" : "/mois",
    description: "Pour les passionnés sérieux de jardinage",
    features: ["Plantes illimitées", "IA expert illimitée 24/7", "Analytics avancés et insights", "Notifications multi-canaux (SMS, Push, Email)", "Export de toutes vos données", "Support prioritaire en direct", "Intégrations météo en temps réel", "Calendrier intelligent prédictif", "Reconnaissance de maladies par IA", "Recommandations personnalisées"],
    cta: "Essayer 30 jours gratuit",
    variant: "default" as const,
    popular: true,
    icon: <Zap className="w-6 h-6" />
  }, {
    name: "Pro Garden",
    price: "25€",
    yearlyPrice: "250€",
    period: isYearly ? "/an" : "/mois",
    description: "Solution complète pour jardiniers professionnels",
    features: ["Tout du plan Plant Parent", "Gestion multi-jardins", "API pour intégrations externes", "Analytics business avancés", "Formation en ligne exclusive", "Accès priorité nouvelles fonctionnalités", "Consultation 1-à-1 avec experts", "Rapports automatisés PDF", "Intégration capteurs IoT", "Garantie satisfaction 60 jours"],
    cta: "Commencer l'essai Pro",
    variant: "outline" as const,
    popular: false,
    icon: <Shield className="w-6 h-6" />
  }];
  const faqs = [{
    question: "Puis-je changer de plan à tout moment ?",
    answer: "Oui, vous pouvez mettre à niveau ou rétrograder votre plan à tout moment. Les changements prennent effet immédiatement."
  }, {
    question: "Y a-t-il une garantie de remboursement ?",
    answer: "Nous offrons une garantie satisfait ou remboursé de 30 jours pour tous les plans payants."
  }, {
    question: "Que se passe-t-il si je dépasse la limite de plantes ?",
    answer: "Avec le plan gratuit, vous recevrez une notification pour passer au plan Plant Parent. Vos données restent sauvegardes."
  }, {
    question: "L'IA fonctionne-t-elle hors ligne ?",
    answer: "L'IA nécessite une connexion internet. Cependant, vos données de plantes sont synchronisées et disponibles hors ligne."
  }];
  return <AppLayout>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-primary/5">
        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="container mx-auto px-4 py-16 text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <Star className="w-4 h-4" />
              <span className="text-sm font-medium">Plans et Tarifs</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
              Choisissez votre plan
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Commencez gratuitement, évoluez selon vos besoins. 
              Plus de <span className="text-primary font-semibold">10,000 jardiniers</span> nous font confiance.
            </p>
            
            {/* Toggle Annual/Monthly */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-sm font-medium ${!isYearly ? 'text-primary' : 'text-muted-foreground'}`}>
                Mensuel
              </span>
              <button onClick={() => setIsYearly(!isYearly)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${isYearly ? 'bg-primary' : 'bg-muted'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${isYearly ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className={`text-sm font-medium ${isYearly ? 'text-primary' : 'text-muted-foreground'}`}>
                Annuel
              </span>
              {isYearly && <Badge variant="secondary" className="ml-2">
                  -17% 💰
                </Badge>}
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="container mx-auto px-4 pb-16">
          <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {plans.map((plan, index) => <Card key={index} className={`relative transition-all duration-300 hover:shadow-2xl hover:scale-105 ${plan.popular ? "border-primary shadow-xl ring-2 ring-primary/20 bg-gradient-to-br from-primary/5 to-primary/10" : "border-border hover:border-primary/30 bg-card/80 backdrop-blur-sm"}`}>
                {plan.popular && <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-primary-light text-primary-foreground px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                      <Star className="w-4 h-4" />
                      Plus populaire
                    </div>
                  </div>}

                <CardHeader className="text-center pb-6">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mb-4">
                    {plan.icon}
                  </div>
                  <CardTitle className="text-2xl font-bold text-card-foreground mb-2">
                    {plan.name}
                  </CardTitle>
                  <p className="text-muted-foreground mb-6">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl font-bold text-card-foreground">
                      {isYearly && plan.yearlyPrice !== "Gratuit" ? plan.yearlyPrice : plan.price}
                    </span>
                    {plan.period && <span className="text-muted-foreground text-lg">
                        {plan.period}
                      </span>}
                  </div>
                  {isYearly && plan.name === "Plant Parent" && <p className="text-sm text-success mt-2 font-medium">
                      Économisez 24€ par an
                    </p>}
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {plan.features.map((feature, featureIndex) => <div key={featureIndex} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                        <span className="text-card-foreground text-sm">{feature}</span>
                      </div>)}
                  </div>

                  <Button variant={plan.variant} className="w-full py-6 text-base font-semibold" size="lg">
                    15 jours gratuit
                  </Button>

                  {plan.name === "Plant Parent"}
                  {plan.name === "Pro Garden"}
                </CardContent>
              </Card>)}
          </div>

          {/* Enterprise Section */}
          <div className="text-center mt-16 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">Besoin d'une solution Enterprise ?</h3>
            <p className="text-muted-foreground mb-6">
              Jardins botaniques, pépinières, écoles d'agriculture ? 
              Nous avons des solutions sur-mesure avec API dédiée, formation équipe et support 24/7.
            </p>
            <Button variant="outline" size="lg" className="gap-2">
              <Shield className="w-5 h-5" />
              Contactez notre équipe Enterprise
            </Button>
          </div>

          {/* FAQ Section */}
          <div className="mt-20 max-w-4xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-12">Questions fréquentes</h3>
            <div className="grid md:grid-cols-2 gap-8">
              {faqs.map((faq, index) => <Card key={index} className="p-6">
                  <h4 className="font-semibold mb-3 text-foreground">{faq.question}</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                </Card>)}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>;
};
export default Pricing;