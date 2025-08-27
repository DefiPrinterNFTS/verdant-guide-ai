import { Star } from "lucide-react";
const TestimonialsSection = () => {
  const testimonials = [{
    name: "Marie Dubois",
    role: "Passionnée de plantes",
    content: "Depuis que j'utilise PlantCare Pro, mes plantes n'ont jamais été aussi belles ! Les rappels intelligents et les conseils IA m'ont transformée en vraie experte.",
    rating: 5,
    avatar: "🌿"
  }, {
    name: "Thomas Martin",
    role: "Débutant en jardinage",
    content: "J'avais toujours eu la main noire, mais cette app m'a guidé étape par étape. Maintenant j'ai 15 plantes en parfaite santé !",
    rating: 5,
    avatar: "🌱"
  }, {
    name: "Sophie Leblanc",
    role: "Collectionneuse",
    content: "Le suivi photo et les analytics m'aident à optimiser mes soins. Ma collection de 40+ plantes n'a jamais été aussi bien organisée.",
    rating: 5,
    avatar: "🪴"
  }];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Témoignages</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Découvrez comment PlantCare Pro transforme la vie de nos utilisateurs
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-card p-6 rounded-xl shadow-sm border border-border">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">{testimonial.avatar}</div>
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
              <div className="flex mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm leading-relaxed">{testimonial.content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;