import { Calendar, Bot, TrendingUp, Camera, Bell, BarChart3 } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Calendar,
      title: "Suivi Automatisé",
      description: "Calendrier intelligent adapté à chaque plante avec rappels personnalisés selon vos habitudes.",
      color: "text-primary"
    },
    {
      icon: Bot,
      title: "Expert IA 24/7",
      description: "Réponses instantanées à toutes vos questions avec diagnostic photo et conseils personnalisés.",
      color: "text-accent"
    },
    {
      icon: TrendingUp,
      title: "Évolution Visible",
      description: "Suivez la croissance avec photos, notes et analytics pour optimiser vos soins.",
      color: "text-success"
    },
    {
      icon: Camera,
      title: "Scan instantané",
      description: "Identifiez vos plantes en 10 secondes avec l'IA et obtenez leur plan de soins personnalisé.",
      color: "text-secondary"
    },
    {
      icon: Bell,
      title: "Rappels Intelligents",
      description: "Notifications adaptées à la météo, vos habitudes et les besoins spécifiques de chaque plante.",
      color: "text-warning"
    },
    {
      icon: BarChart3,
      title: "Analytics Pro",
      description: "Insights détaillés sur la santé, croissance et performance de votre collection.",
      color: "text-primary-light"
    }
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Tout ce dont vous avez besoin pour réussir
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Des outils professionnels conçus pour transformer chaque passionné en expert du jardinage d'intérieur
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="mb-4">
                  <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center ${feature.color}`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-card-foreground mb-3">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;