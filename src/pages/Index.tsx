import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Bot, Camera, Leaf, CheckCircle2, Users, Star, Clock, Zap, Shield, Heart, ChevronDown, Play } from "lucide-react";
import homeBg from "@/assets/home-bg-clean.jpg";
import TestimonialsSection from "@/components/TestimonialsSection";
import PricingSection from "@/components/PricingSection";
const Index = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const testimonials = [{
    name: "Marie L.",
    role: "Passionnée de plantes",
    content: "Mes plantes n'ont jamais été aussi belles ! L'IA m'aide vraiment à comprendre leurs besoins.",
    rating: 5
  }, {
    name: "Thomas K.",
    role: "Débutant en jardinage",
    content: "Enfin une app qui me dit exactement quoi faire et quand. Plus de plantes mortes !",
    rating: 5
  }, {
    name: "Sophie M.",
    role: "Collectionneuse",
    content: "Le suivi automatique de mes 50+ plantes me fait gagner un temps fou.",
    rating: 5
  }];
  const features = [{
    icon: Camera,
    title: "Identification IA Instantanée",
    description: "Photographiez n'importe quelle plante et obtenez son identification + plan de soins complet en 10 secondes",
    gradient: "from-blue-400 to-blue-600"
  }, {
    icon: Bot,
    title: "Coach Botanique Personnel",
    description: "Assistant IA 24/7 qui connaît chaque plante de votre collection et répond à toutes vos questions",
    gradient: "from-green-400 to-green-600"
  }, {
    icon: Clock,
    title: "Calendrier Intelligent",
    description: "Rappels automatiques personnalisés pour l'arrosage, fertilisation et rempotage de chaque plante",
    gradient: "from-purple-400 to-purple-600"
  }, {
    icon: Zap,
    title: "Actions Rapides",
    description: "Marquez vos soins en un clic et suivez la santé de vos plantes avec des indicateurs visuels",
    gradient: "from-orange-400 to-orange-600"
  }];
  const stats = [{
    number: "10K+",
    label: "Plantes identifiées"
  }, {
    number: "2K+",
    label: "Utilisateurs actifs"
  }, {
    number: "98%",
    label: "Taux de satisfaction"
  }, {
    number: "24/7",
    label: "Support IA"
  }];
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-success/10">
      {/* Header moderne */}
      <header className="relative z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-success flex items-center justify-center shadow-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                  PlantCare Pro
                </h1>
                <p className="text-xs text-muted-foreground">Powered by AI</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="rounded-full">
                  Connexion
                </Button>
              </Link>
              <Link to="/signup">
                <Button className="gradient-primary shadow-lg hover:shadow-xl transition-all duration-300 rounded-full">
                  Commencer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section Ultra-Moderne */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `url(${homeBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }} />
        
        {/* Éléments décoratifs */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-primary/20 to-success/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-br from-success/20 to-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-primary/10 to-success/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="text-center space-y-8">
            {/* Badge de lancement */}
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-success/10 border border-primary/20 rounded-full px-4 py-2 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Nouveau : IA avancée intégrée</span>
              <Badge variant="secondary" className="text-xs">BETA</Badge>
            </div>

            {/* Titre principal */}
            <div className="space-y-6">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-primary via-success to-primary bg-clip-text text-[#000800]/0 text-5xl">Transformez-vous</span>
                <br />
                <span className="text-foreground text-5xl">
                  en expert des plantes
                </span>
              </h1>
              <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">Scannez et obtenez instantanément un calendrier de soins personnalisé.Notre assistant botaniste IA vous assiste avec des rappels intelligents sur vos canaux préférés !
            </p>
            </div>

            {/* Processus visuel */}
            <div className="flex items-center justify-center gap-4 lg:gap-8 flex-wrap">
              <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold">Photographier</span>
              </div>
              <ArrowRight className="w-6 h-6 text-primary hidden lg:block" />
              <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold text-left">Création automatique
de votre agenda de soins
              </span>
              </div>
              <ArrowRight className="w-6 h-6 text-primary hidden lg:block" />
              <div className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg border border-border/50">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center shadow-lg">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold">Soigner</span>
              </div>
            </div>

            {/* CTA principal */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link to="/signup">
                  <Button size="lg" className="gradient-primary shadow-xl hover:shadow-2xl transition-all duration-300 text-lg px-8 py-6 hover:scale-105 rounded-2xl text-slate-950 bg-slate-50">
                    <Camera className="w-5 h-5 mr-2" />
                    Commencer gratuitement
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                
              </div>
              <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>Gratuit pendant 14 jours</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>Aucune carte requise</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>Résultats instantanés</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Indicateur de scroll */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-muted-foreground" />
        </div>
      </section>

      {/* Statistiques */}
      <section className="py-16 bg-card/50 backdrop-blur-sm border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>)}
          </div>
        </div>
      </section>

      {/* Fonctionnalités principales */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Fonctionnalités <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">révolutionnaires</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Découvrez comment PlantCare Pro révolutionne le soin des plantes avec une technologie de pointe
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {features.map((feature, index) => <Card key={index} className="group relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="relative p-8">
                  <div className="flex items-start gap-6">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-4 group-hover:text-primary transition-colors duration-300">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground text-lg leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>)}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-success/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Ce que disent nos <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">utilisateurs</span>
            </h2>
          </div>

          <Card className="max-w-4xl mx-auto border-0 shadow-2xl bg-card/80 backdrop-blur-sm">
            <CardContent className="p-12">
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />)}
                </div>
                <blockquote className="text-2xl font-medium text-foreground mb-8 leading-relaxed">
                  "{testimonials[currentTestimonial].content}"
                </blockquote>
                <div>
                  <div className="font-semibold text-lg text-primary">
                    {testimonials[currentTestimonial].name}
                  </div>
                  <div className="text-muted-foreground">
                    {testimonials[currentTestimonial].role}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center mt-8 gap-2">
            {testimonials.map((_, index) => <button key={index} onClick={() => setCurrentTestimonial(index)} className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentTestimonial ? 'bg-primary scale-125' : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'}`} />)}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-br from-primary to-success relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/90 to-success/90" />
          <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-10 left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        </div>
        
        <div className="relative container mx-auto px-4 text-center text-white">
          <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-4xl lg:text-6xl font-bold leading-tight">
              Prêt à devenir un expert des plantes ?
            </h2>
            <p className="text-xl lg:text-2xl text-white/90 leading-relaxed">
              Rejoignez des milliers d'utilisateurs qui ont transformé leur relation avec les plantes grâce à PlantCare Pro
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-8">
              <Link to="/signup">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-2xl hover:shadow-3xl transition-all duration-300 rounded-2xl text-xl px-12 py-8 hover:scale-105 font-semibold">
                  <Camera className="w-6 h-6 mr-3" />
                  Commencer maintenant
                  <ArrowRight className="w-6 h-6 ml-3" />
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-8 pt-8 text-white/80">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <span>100% Sécurisé</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>2000+ utilisateurs</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                <span>Note 4.9/5</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <PricingSection />

      {/* Footer minimaliste */}
      <footer className="py-12 bg-background border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-success flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-foreground">PlantCare Pro</span>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2024 PlantCare Pro. Fait avec ❤️ pour les amoureux des plantes.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;