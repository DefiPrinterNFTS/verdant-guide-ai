import { X, CheckCircle } from "lucide-react";

const ProblemSolutionSection = () => {
  const problems = [
    "Plantes qui meurent par oubli",
    "Confusion sur les besoins spécifiques",
    "Pas de suivi d'évolution"
  ];

  const solutions = [
    "Rappels personnalisés automatiques",
    "Conseils experts instantanés",
    "Historique complet de croissance"
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Transformez votre passion en expertise
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Passez des erreurs coûteuses aux soins professionnels avec notre accompagnement intelligent
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Problems - Before */}
          <div className="space-y-6">
            <div className="text-center lg:text-left">
              <h3 className="text-2xl font-semibold text-foreground mb-2">Avant</h3>
              <p className="text-muted-foreground">Les défis du jardinage d'intérieur</p>
            </div>
            
            <div className="space-y-4">
              {problems.map((problem, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-background rounded-lg border border-border">
                  <div className="mt-0.5">
                    <X className="w-5 h-5 text-destructive" />
                  </div>
                  <span className="text-foreground">{problem}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Solutions - After */}
          <div className="space-y-6">
            <div className="text-center lg:text-left">
              <h3 className="text-2xl font-semibold text-foreground mb-2">Après</h3>
              <p className="text-muted-foreground">Avec PlantCare Pro</p>
            </div>
            
            <div className="space-y-4">
              {solutions.map((solution, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-background rounded-lg border border-border shadow-sm">
                  <div className="mt-0.5">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <span className="text-foreground">{solution}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSolutionSection;