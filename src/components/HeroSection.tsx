import { Button } from "@/components/ui/button";
import { Play, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-plants.jpg";

const HeroSection = () => {
  return (
    <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 gradient-subtle">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Prenez soin de vos plantes comme un{" "}
                <span className="text-primary">professionnel</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Suivi personnalisé • Rappels intelligents • Conseils d'experts en temps réel
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="lg" className="text-lg px-8 py-6" asChild>
                <Link to="/signup">Commencer gratuitement</Link>
              </Button>
              <Button variant="ghost" size="lg" className="text-lg px-8 py-6">
                <Play className="w-5 h-5 mr-2" />
                Voir comment ça marche
              </Button>
            </div>

            {/* Social Proof */}
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>1,200+ passionnés de plantes</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>4.9/5 étoiles sur 180+ avis</span>
              </div>
            </div>
          </div>

          {/* Right Column - Hero Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img
                src={heroImage}
                alt="Belle collection de plantes d'intérieur bien entretenues"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
            
            {/* Floating Cards */}
            <div className="absolute -bottom-6 -left-6 bg-card border border-border rounded-xl p-4 shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl">🌱</span>
                </div>
                <div>
                  <p className="font-semibold text-card-foreground">Monstera Deliciosa</p>
                  <p className="text-sm text-muted-foreground">Arrosage dans 2 jours</p>
                </div>
              </div>
            </div>

            <div className="absolute -top-4 -right-4 bg-card border border-border rounded-xl p-3 shadow-lg">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">12</p>
                <p className="text-sm text-muted-foreground">Plantes en santé</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;