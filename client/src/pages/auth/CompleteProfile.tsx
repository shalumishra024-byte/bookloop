import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { AlertCircle, CheckCircle2, LogOut } from 'lucide-react';

export const CompleteProfile: React.FC = () => {
  const { user, studentProfile, role, isAuthenticated, loading: authLoading, completeStudentProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    studentId: '',
    department: 'Computer Science & Engineering',
    academicYear: '1st Year',
    semester: '1st Semester',
    collegeAffiliation: 'School of Engineering & Technology',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: studentProfile ? prev.fullName || user.name || '' : user.name || '',
        studentId: studentProfile?.studentId || prev.studentId,
        department: studentProfile?.department || prev.department,
        academicYear: studentProfile?.academicYear || prev.academicYear,
        semester: studentProfile?.semester || prev.semester,
        collegeAffiliation: studentProfile?.collegeAffiliation || prev.collegeAffiliation,
      }));
    }
  }, [user, studentProfile]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-xs text-muted-foreground">Loading your account...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'LIBRARIAN') {
    return <Navigate to="/librarian" replace />;
  }

  if (user.isProfileComplete && studentProfile) {
    return <Navigate to="/student" replace />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.studentId.trim()) {
      setError('Please enter your official Student ID / Registration Number.');
      return;
    }
    if (!formData.collegeAffiliation.trim()) {
      setError('Please enter your College Affiliation / Campus.');
      return;
    }

    setSaving(true);
    try {
      await completeStudentProfile(formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/student', { replace: true });
      }, 600);
    } catch (err: any) {
      setError(err.message || 'Failed to save student profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-8 bg-background">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo className="h-12 w-12 rounded-xl shadow-sm" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Complete Your Profile</h1>
          <p className="text-sm text-muted-foreground">
            Provide your academic details to finish setting up your BookLoop student account
          </p>
        </div>

        <Card className="border-border shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Student Enrollment Details</CardTitle>
            <CardDescription className="text-xs">
              Signed in as <strong>{user.email}</strong>. All fields below are required before accessing the library.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-xs bg-destructive/15 text-destructive rounded-md flex items-center space-x-2 border border-destructive/20 font-medium">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-3 text-xs bg-emerald-500/15 text-emerald-700 rounded-md flex items-center space-x-2 border border-emerald-500/20 font-medium">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>Profile completed! Redirecting to Student Dashboard...</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Full Name *</label>
                  <Input
                    name="fullName"
                    placeholder="e.g. Priya Sharma"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Student ID / Roll No *</label>
                  <Input
                    name="studentId"
                    placeholder="e.g. CS-2024-108"
                    value={formData.studentId}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Department / Branch *</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="flex h-9 w-full rounded-md border border-input bg-card text-card-foreground px-3 py-1 text-sm shadow-sm"
                  >
                    <option value="Computer Science & Engineering">Computer Science</option>
                    <option value="Information Technology">Information Tech</option>
                    <option value="Electrical Engineering">Electrical Engg</option>
                    <option value="Mechanical Engineering">Mechanical Engg</option>
                    <option value="Civil Engineering">Civil Engg</option>
                    <option value="Sciences & Humanities">Sciences &amp; Math</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Academic Year *</label>
                  <select
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                    className="flex h-9 w-full rounded-md border border-input bg-card text-card-foreground px-3 py-1 text-sm shadow-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Semester *</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    className="flex h-9 w-full rounded-md border border-input bg-card text-card-foreground px-3 py-1 text-sm shadow-sm"
                  >
                    <option value="1st Semester">Sem 1</option>
                    <option value="2nd Semester">Sem 2</option>
                    <option value="3rd Semester">Sem 3</option>
                    <option value="4th Semester">Sem 4</option>
                    <option value="5th Semester">Sem 5</option>
                    <option value="6th Semester">Sem 6</option>
                    <option value="7th Semester">Sem 7</option>
                    <option value="8th Semester">Sem 8</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">College Affiliation / Campus *</label>
                <Input
                  name="collegeAffiliation"
                  placeholder="e.g. School of Engineering & Technology"
                  value={formData.collegeAffiliation}
                  onChange={handleChange}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={saving || success}>
                {saving ? 'Saving Profile...' : 'Save & Continue to Student Dashboard'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="border-t border-border pt-4 flex justify-between items-center text-xs text-muted-foreground">
            <span>Need a different Google account?</span>
            <Button type="button" variant="ghost" size="sm" className="text-xs h-7" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5 mr-1" />
              Sign out
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
