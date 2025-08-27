import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, Star, Crown, Zap, X } from "lucide-react";

interface SubscriptionUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueFree: () => void;
  onUpgrade: (plan: string) => void;
}

const SubscriptionUpgradeModal = ({ 
  isOpen, 
  onClose, 
  onContinueFree, 
  onUpgrade 
}: SubscriptionUpgradeModalProps) => {
  const plans = [
    {
      name: "Hobbyist",
      price: "Gratuit",
      description: "Commencez votre aventure jardinage",
      features: [
        "5 plantes maximum",
        "Rappels de base",
        "Chat IA limité (10/mois)",
        "Support communautaire"
      ],
      cta: "Continuer gratuitement",
      variant: "outline" as const,
      popular: false,
      icon: <Crown className="w-5 h-5" />
    },
    {
      name: "Plant Parent", 
      price: "12€",
      period: "/mois",
      description: "Débloquez tout le potentiel",
      features: [
        "Plantes illimitées",
        "IA expert 24/7 illimitée",
        "Analytics avancés",
        "Notifications multi-canaux",
        "Export données",
        "Support prioritaire"
      ],
      cta: "Essayer 30 jours gratuit",
      variant: "default" as const,
      popular: true,
      icon: <Zap className="w-5 h-5" />
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl p-0 gap-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-bold mb-2">
                🎉 Félicitations ! Première plante ajoutée
              </DialogTitle>
              <p className="text-muted-foreground">
                Choisissez votre expérience PlantCare Pro
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="px-6 pb-6">
          <div className="grid md:grid-cols-2 gap-6">
            {plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative transition-all duration-300 hover:shadow-lg ${
                  plan.popular 
                    ? "border-primary shadow-md ring-2 ring-primary/20 bg-gradient-to-br from-primary/5 to-primary/10" 
                    : "border-border hover:border-primary/30"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-primary-light text-primary-foreground px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Recommandé
                    </div>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="mx-auto w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-3">
                    {plan.icon}
                  </div>
                  <CardTitle className="text-xl font-bold mb-1">
                    {plan.name}
                  </CardTitle>
                  <p className="text-muted-foreground text-sm mb-4">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-3xl font-bold text-card-foreground">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-muted-foreground">
                        {plan.period}
                      </span>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    variant={plan.variant} 
                    className="w-full" 
                    onClick={() => {
                      if (plan.name === "Hobbyist") {
                        onContinueFree();
                      } else {
                        onUpgrade(plan.name);
                      }
                    }}
                  >
                    {plan.cta}
                  </Button>

                  {plan.popular && (
                    <p className="text-center text-xs text-muted-foreground">
                      30 jours satisfait ou remboursé
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Vous pouvez changer de plan à tout moment dans vos paramètres
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionUpgradeModal;