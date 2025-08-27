import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Download,
  Upload,
  CreditCard,
  Globe,
  Moon,
  Sun
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";

const Settings = () => {
  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Paramètres</h1>
          <p className="text-muted-foreground">
            Gérez votre compte et personnalisez votre expérience
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="preferences">Préférences</TabsTrigger>
            <TabsTrigger value="data">Données</TabsTrigger>
            <TabsTrigger value="billing">Facturation</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Informations personnelles</span>
                </CardTitle>
                <CardDescription>
                  Mettez à jour vos informations de profil
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src="" alt="Profile" />
                    <AvatarFallback className="text-lg">U</AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Changer la photo
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      JPG, PNG jusqu'à 5MB
                    </p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Prénom</Label>
                    <Input id="firstName" defaultValue="Marie" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Nom</Label>
                    <Input id="lastName" defaultValue="Dubois" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="marie.dubois@example.com" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio (optionnelle)</Label>
                  <Input id="bio" placeholder="Passionnée de plantes depuis..." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Localisation</Label>
                  <Input id="location" placeholder="Paris, France" />
                </div>

                <Button>Sauvegarder les modifications</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="h-5 w-5" />
                  <span>Préférences de notification</span>
                </CardTitle>
                <CardDescription>
                  Choisissez comment vous souhaitez être notifié
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Notification Types */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Rappels de soins</h4>
                      <p className="text-sm text-muted-foreground">
                        Notifications pour arrosage, fertilisation, etc.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Conseils d'experts</h4>
                      <p className="text-sm text-muted-foreground">
                        Tips et recommandations personnalisées
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Mises à jour de l'app</h4>
                      <p className="text-sm text-muted-foreground">
                        Nouvelles fonctionnalités et améliorations
                      </p>
                    </div>
                    <Switch />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Alertes urgentes</h4>
                      <p className="text-sm text-muted-foreground">
                        Notifications pour problèmes détectés
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                {/* Notification Channels */}
                <div className="border-t pt-6">
                  <h4 className="font-medium mb-4">Canaux de notification</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Bell className="h-4 w-4" />
                        <span>Notifications push</span>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Globe className="h-4 w-4" />
                        <span>Email</span>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>

                {/* Quiet Hours */}
                <div className="border-t pt-6">
                  <h4 className="font-medium mb-4">Heures silencieuses</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Aucune notification pendant ces heures
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="quietStart">Début</Label>
                      <Input id="quietStart" type="time" defaultValue="22:00" />
                    </div>
                    <div>
                      <Label htmlFor="quietEnd">Fin</Label>
                      <Input id="quietEnd" type="time" defaultValue="08:00" />
                    </div>
                  </div>
                </div>

                <Button>Sauvegarder les préférences</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="h-5 w-5" />
                  <span>Préférences d'affichage</span>
                </CardTitle>
                <CardDescription>
                  Personnalisez l'apparence de l'application
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Mode sombre</h4>
                    <p className="text-sm text-muted-foreground">
                      Interface sombre pour réduire la fatigue oculaire
                    </p>
                  </div>
                  <Switch />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Langue</Label>
                  <select 
                    id="language" 
                    className="w-full p-2 border border-border rounded-md bg-background"
                    defaultValue="fr"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="es">Español</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="units">Unités de mesure</Label>
                  <select 
                    id="units" 
                    className="w-full p-2 border border-border rounded-md bg-background"
                    defaultValue="metric"
                  >
                    <option value="metric">Métrique (cm, °C)</option>
                    <option value="imperial">Impérial (in, °F)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Fuseau horaire</Label>
                  <select 
                    id="timezone" 
                    className="w-full p-2 border border-border rounded-md bg-background"
                    defaultValue="Europe/Paris"
                  >
                    <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="America/New_York">America/New_York (GMT-5)</option>
                  </select>
                </div>

                <Button>Sauvegarder les préférences</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Download className="h-5 w-5" />
                  <span>Gestion des données</span>
                </CardTitle>
                <CardDescription>
                  Exportez, importez ou supprimez vos données
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium">Exporter mes données</h4>
                      <p className="text-sm text-muted-foreground">
                        Téléchargez toutes vos données en format JSON
                      </p>
                    </div>
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Exporter
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium">Sauvegarder la collection</h4>
                      <p className="text-sm text-muted-foreground">
                        Créez une sauvegarde de vos plantes et historique
                      </p>
                    </div>
                    <Button variant="outline">
                      <Upload className="h-4 w-4 mr-2" />
                      Sauvegarder
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                    <div>
                      <h4 className="font-medium text-destructive">Supprimer le compte</h4>
                      <p className="text-sm text-muted-foreground">
                        Suppression définitive de toutes vos données
                      </p>
                    </div>
                    <Button variant="destructive">
                      Supprimer
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="h-5 w-5" />
                  <span>Abonnement et facturation</span>
                </CardTitle>
                <CardDescription>
                  Gérez votre abonnement et méthodes de paiement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Plan */}
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium">Plan actuel</h4>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="default">Pro</Badge>
                        <span className="text-sm text-muted-foreground">12€/mois</span>
                      </div>
                    </div>
                    <Button variant="outline">Changer de plan</Button>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    <p>Prochaine facturation le 21 janvier 2025</p>
                    <p>Plantes illimitées • IA expert • Analytics avancés</p>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-4">
                  <h4 className="font-medium">Méthode de paiement</h4>
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">•••• •••• •••• 4242</p>
                          <p className="text-sm text-muted-foreground">Expire 12/2027</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Modifier
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Billing History */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Historique de facturation</h4>
                    <Button variant="outline" size="sm">
                      Voir tout
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    {[
                      { date: "21 Déc 2024", amount: "12,00 €", status: "Payé" },
                      { date: "21 Nov 2024", amount: "12,00 €", status: "Payé" },
                      { date: "21 Oct 2024", amount: "12,00 €", status: "Payé" }
                    ].map((invoice, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div>
                          <p className="font-medium">{invoice.amount}</p>
                          <p className="text-sm text-muted-foreground">{invoice.date}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary">{invoice.status}</Badge>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default Settings;