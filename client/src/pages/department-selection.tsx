import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PWAHeader from "@/components/pwa-header";
import { Building2, Wrench, Trash2, Zap, CarTaxiFront, Droplets } from "lucide-react";
import { useTranslation } from 'react-i18next';

const departments = [
  { id: 'pothole', name: 'Pothole Repair', description: 'Road maintenance and pothole repairs', icon: CarTaxiFront, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-300' },
  { id: 'garbage', name: 'Waste Management', description: 'Garbage collection and waste disposal', icon: Trash2, color: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300' },
  { id: 'naked_wire', name: 'Wire Safety', description: 'Electrical wire maintenance and safety', icon: Zap, color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300' },
  { id: 'drainage', name: 'Drainage System', description: 'Water drainage and sewage maintenance', icon: Droplets, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' },
  { id: 'electricity', name: 'Electricity', description: 'Electrical infrastructure and power supply', icon: Zap, color: 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300' },
];

export default function DepartmentSelection() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();

  const updateDepartmentMutation = useMutation({
    mutationFn: async (department: string) => {
      return apiRequest('PATCH', '/api/auth/user/department', { department });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome aboard!",
        description: "Your department has been set successfully.",
      });
      // Reload page to refresh user data and show dashboard
      window.location.reload();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set department",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!selectedDepartment) {
      toast({
        title: "Please select a department",
        description: "You need to select a department to continue.",
        variant: "destructive",
      });
      return;
    }
    updateDepartmentMutation.mutate(selectedDepartment);
  };

  const displayName = (user as any)?.firstName 
    ? `${(user as any).firstName}${(user as any)?.lastName ? ` ${(user as any).lastName}` : ''}`
    : (user as any)?.email?.split('@')[0] || 'Authority User';

  return (
    <div className="min-h-screen bg-background">
      <PWAHeader />
      
      <div className="container mx-auto px-4 py-6 pt-20">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <Building2 className="text-2xl text-primary-foreground" size={28} />
            </div>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
              Welcome, {displayName}!
            </h1>
            <p className="text-muted-foreground text-lg mb-2">
              Your Employee ID: <span className="font-mono font-semibold" data-testid="text-employee-id">
                {(user as any)?.employeeId || 'Loading...'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Please select your department to complete your account setup
            </p>
          </div>

          {/* Department Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Select Your Department</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {departments.map((dept) => {
                  const IconComponent = dept.icon;
                  const isSelected = selectedDepartment === dept.id;
                  
                  return (
                    <Card 
                      key={dept.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        isSelected ? 'ring-2 ring-primary shadow-lg' : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedDepartment(dept.id)}
                      data-testid={`card-department-${dept.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${dept.color}`}>
                            <IconComponent size={24} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">
                              {dept.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {dept.description}
                            </p>
                          </div>
                          {isSelected && (
                            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-primary-foreground rounded-full"></div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={handleSubmit}
                  disabled={!selectedDepartment || updateDepartmentMutation.isPending}
                  size="lg"
                  className="px-8"
                  data-testid="button-confirm-department"
                >
                  {updateDepartmentMutation.isPending ? "Setting up..." : "Complete Setup"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}