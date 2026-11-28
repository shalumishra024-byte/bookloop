import React, { useEffect, useState } from 'react';
import { libraryService } from '@/services/libraryService';
import { StudentProfile, User } from '@college-library/shared';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Search, Sparkles, Trash2 } from 'lucide-react';

export const LibrarianStudents: React.FC = () => {
  const [students, setStudents] = useState<{ user: User; profile: StudentProfile }[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [studentToRemove, setStudentToRemove] = useState<{ user: User; profile: StudentProfile } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStudents = async () => {
    setLoading(true);
    const list = await libraryService.getStudentsList();
    setStudents(list);
    setLoading(false);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleConfirmRemove = async () => {
    if (!studentToRemove) return;
    setRemoving(true);
    setErrorMsg(null);
    try {
      const res = await libraryService.removeStudent(studentToRemove.user.id);
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to remove student.');
        setStudentToRemove(null);
        return;
      }
      setMsg(res.message || `${studentToRemove.user.name} has been removed.`);
      setStudentToRemove(null);
      await loadStudents();
    } catch {
      setErrorMsg('Error removing student.');
    } finally {
      setRemoving(false);
      setTimeout(() => setMsg(null), 4500);
    }
  };

  const filtered = students.filter(s =>
    s.user.name.toLowerCase().includes(search.toLowerCase()) ||
    s.user.email.toLowerCase().includes(search.toLowerCase()) ||
    s.profile.studentId.toLowerCase().includes(search.toLowerCase()) ||
    s.profile.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-border">
        <h1 className="text-2xl font-bold tracking-tight">Registered Students Directory</h1>
        <p className="text-sm text-muted-foreground">
          View enrolled college students, verified roll numbers, department affiliations, and donation Impact Scores
        </p>
      </div>

      <div className="flex items-center space-x-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input
            placeholder="Search by student name, roll no, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {msg && (
        <div className="p-3 text-xs bg-emerald-500/15 text-emerald-700 border border-emerald-500/20 rounded-md font-medium">
          {msg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 text-xs bg-destructive/15 text-destructive border border-destructive/20 rounded-md font-medium">
          {errorMsg}
        </div>
      )}

      <Card>
        <CardHeader className="py-4">
          <CardTitle className="text-base">Enrolled Students ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="p-6 text-center text-xs text-muted-foreground">Loading student profiles...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-md">
              No students found matching your search.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Student ID / Roll No</TableHead>
                  <TableHead>Department / Branch</TableHead>
                  <TableHead>Year & Semester</TableHead>
                  <TableHead>Donation Impact Score</TableHead>
                  <TableHead>Active Loans</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(({ user, profile }) => (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <div>
                        <span className="font-semibold text-xs block">{user.name}</span>
                        <span className="text-[11px] text-muted-foreground">{user.email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{profile.studentId}</TableCell>
                    <TableCell className="text-xs">{profile.department}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {profile.academicYear} • {profile.semester}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1.5 font-bold text-xs text-amber-700 dark:text-amber-400">
                        <Sparkles className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        <span>{profile.impactScore} pts</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono font-medium">
                      {profile.activeBorrowingsCount} books
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-7 text-xs px-2.5"
                        onClick={() => {
                          setErrorMsg(null);
                          setStudentToRemove({ user, profile });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Confirm Student Removal Dialog */}
      <Dialog open={!!studentToRemove} onOpenChange={(open) => !open && setStudentToRemove(null)}>
        <DialogHeader>
          <DialogTitle>Remove Registered Student</DialogTitle>
          <DialogDescription>
            Confirm whether you want to remove this student from active library access.
          </DialogDescription>
        </DialogHeader>
        {studentToRemove && (
          <div className="py-2 space-y-2 text-xs">
            <p>
              Are you sure you want to remove <strong>{studentToRemove.user.name}</strong> ({studentToRemove.profile.studentId})?
            </p>
            <p className="text-muted-foreground">
              If the student has historical transactions or donations, their account will be deactivated so they can no longer log in while preserving library records. Students with active issued books cannot be removed until books are returned.
            </p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setStudentToRemove(null)} disabled={removing}>
            Cancel
          </Button>
          <Button variant="destructive" size="sm" onClick={handleConfirmRemove} disabled={removing}>
            {removing ? 'Removing...' : 'Confirm Remove'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
};
