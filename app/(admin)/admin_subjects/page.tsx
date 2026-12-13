'use client';

import { useState, useEffect } from 'react';

type TeacherSummary = { id: number; name: string };

type SubjectRow = {
  id: number;
  subject_name: string;
  subject_code: string;
  teachers?: TeacherSummary[];
};

type ClassRow = {
  id: number;
  grade: string;
  teacher_name: string;
  class_date: string;
  start_time: string;
  end_time: string;
  zoom_link?: string | null;
};

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // අලුත් States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState<number | null>(null);
  const [isEditingClass, setIsEditingClass] = useState(false);
  const [editClassId, setEditClassId] = useState<number | null>(null);

  // මේක අලුතින් එකතු කළා - Form එක පෙන්නනවද නැද්ද කියලා බලන්න
  const [showAddForm, setShowAddForm] = useState(false);

  const [selectedTeacher, setSelectedTeacher] = useState<TeacherSummary | null>(null);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ subject_name: '', subject_code: '' });
  
  const [selectedSubject, setSelectedSubject] = useState<SubjectRow | null>(null);
  const [classFormData, setClassFormData] = useState({ teacher_id: '', grade: '', class_date: '', start_time: '', end_time: '', zoom_link: '' });

  const weekdays = [
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
    { value: 'Sunday', label: 'Sunday' },
  ];

  const fetchData = async () => {
    try {
      const subRes = await fetch('/api/subjects', { cache: 'no-store' });
      const subData: unknown = await subRes.json();

      if (!subRes.ok) {
        console.error('GET /api/subjects failed:', subData);
        setSubjects([]);
        return;
      }

      setSubjects(Array.isArray(subData) ? subData as SubjectRow[] : []);
    } catch (error) {
      console.error('Network error while loading subjects:', error);
      setSubjects([]);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      await fetchData();
    };

    void loadInitialData();
  }, []);

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const result: unknown = await res.json();

    if (res.ok) {
      setIsModalOpen(false);
      setFormData({ subject_name: '', subject_code: '' });
      await fetchData();
    } else {
      const message = typeof result === 'object' && result !== null && 'message' in result
        ? String((result as { message: unknown }).message)
        : 'Failed to create subject';
      console.error('POST /api/subjects failed:', res.status, result);
      alert(message);
    }
    setLoading(false);
  };

  const handleSubmitClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!selectedSubject) {
      setLoading(false);
      return;
    }

    const method = isEditingClass ? 'PUT' : 'POST';
    const bodyData = isEditingClass 
      ? { ...classFormData, id: editClassId } 
      : { ...classFormData, subject_id: selectedSubject.id };

    const res = await fetch('/api/classes', {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyData),
    });

    if (res.ok) {
      setShowAddForm(false); // Form එක වහන්න
      resetClassForm();
      fetchClasses(selectedSubject.id);
    } else {
      const error = await res.json();
      alert(error.message || 'Failed to save class');
    }
    setLoading(false);
  };

  const confirmDeleteClass = async () => {
    if (!classToDelete || !selectedSubject) return;
    setLoading(true);

    const res = await fetch(`/api/classes?id=${classToDelete}`, { method: 'DELETE' });

    if (res.ok) {
      setIsDeleteModalOpen(false);
      setClassToDelete(null);
      fetchClasses(selectedSubject.id);
    } else {
      alert("Failed to delete class.");
    }
    setLoading(false);
  };

  const fetchClasses = async (subjectId: number) => {
    const res = await fetch(`/api/classes?subject_id=${subjectId}`);
    const data = await res.json();
    if (Array.isArray(data)) {
      setClasses(data as ClassRow[]);
    } else {
      setClasses([]);
    }
  };

  const resetClassForm = () => {
    setClassFormData({ teacher_id: '', grade: '', class_date: '', start_time: '', end_time: '', zoom_link: '' });
    setIsEditingClass(false);
    setEditClassId(null);
  };

  const openAddClassForTeacher = (subject: SubjectRow, teacher: TeacherSummary) => {
    setSelectedSubject(subject);
    resetClassForm();
    setClassFormData({ 
      ...classFormData, 
      teacher_id: teacher.id.toString() 
    });
    setShowAddForm(true); // Form එක පෙන්නන්න
  };

  const openEditClassModal = (cls: ClassRow) => {
    setClassFormData({
      teacher_id: '', 
      grade: cls.grade,
      class_date: cls.class_date,
      start_time: cls.start_time.slice(0, 5),
      end_time: cls.end_time.slice(0, 5),
      zoom_link: cls.zoom_link || ''
    });
    setEditClassId(cls.id);
    setIsEditingClass(true);
    setShowAddForm(true); // Edit කරද්දීත් Form එක පෙන්නන්න
  };

  const openDeleteModal = (classId: number) => {
    setClassToDelete(classId);
    setIsDeleteModalOpen(true);
  };

  const openDetailsModal = async (subject: SubjectRow) => {
    setSelectedSubject(subject);
    setSelectedTeacher(null);
    setShowAddForm(false); // අලුතින් ඇතුල් වෙද්දී Form එක හංගන්න
    await fetchClasses(subject.id);
    setIsDetailsModalOpen(true);
  };

  const getTeacherClasses = () => {
    if (!selectedTeacher) return [];
    return classes.filter(c => c.teacher_name === selectedTeacher.name);
  };

  const safeSubjects = Array.isArray(subjects) ? subjects : [];

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Manage Subjects</h1>
          <p className="text-slate-500 mt-1">Create subjects and schedule classes. Teachers are assigned automatically from User Management.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition-all">
          + Add New Subject
        </button>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {safeSubjects.map((subject) => (
          <div 
            key={subject.id} 
            onClick={() => openDetailsModal(subject)} 
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-teal-300 cursor-pointer transition-all relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50/50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
            
            <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-teal-600 transition-colors">{subject.subject_name}</h3>
            <p className="text-sm font-medium text-teal-600 bg-teal-50 inline-block px-2 py-1 rounded-md mb-4">{subject.subject_code}</p>
            
            <div className="pt-4 border-t border-slate-50">
                <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Assigned Teachers</span>
                    <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-full">{Array.isArray(subject.teachers) ? subject.teachers.length : 0}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                    {Array.isArray(subject.teachers) && subject.teachers.length > 0 ? subject.teachers.map((t) => (
                        <span key={t.id} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{t.name}</span>
                    )) : <span className="text-xs text-rose-400 italic">No teachers assigned</span>}
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- MODALS --- */}

      {/* 1. Add New Subject Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Add New Subject</h2>
            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name</label>
                <input required type="text" value={formData.subject_name} onChange={e => setFormData({...formData, subject_name: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject Code</label>
                <input required type="text" value={formData.subject_code} onChange={e => setFormData({...formData, subject_code: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none text-black" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-slate-600 bg-slate-100 rounded-xl font-medium">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 py-2 text-white bg-teal-600 rounded-xl font-medium">{loading ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Details Modal - අපි දැන් මේක ඇතුලේම Form එක දානවා */}
      {isDetailsModalOpen && selectedSubject && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            
            <div className="p-6 bg-slate-800 text-white relative">
              <button onClick={() => setIsDetailsModalOpen(false)} className="absolute top-6 right-6 text-3xl font-bold text-slate-300 hover:text-white">&times;</button>
              
              {!selectedTeacher ? (
                <>
                  <h2 className="text-2xl font-bold mb-1">{selectedSubject.subject_name}</h2>
                  <p className="text-teal-400 font-medium">{selectedSubject.subject_code}</p>
                  <p className="text-sm text-slate-300 mt-2">Click on a teacher to see their class schedule.</p>
                </>
              ) : (
                <>
                  <button onClick={() => { setSelectedTeacher(null); setShowAddForm(false); }} className="text-sm font-medium text-slate-300 hover:text-white mb-2 flex items-center gap-1">&larr; Back to Subject</button>
                  <h2 className="text-2xl font-bold mb-1">{selectedTeacher.name}</h2>
                  <p className="text-teal-400 font-medium">{selectedSubject.subject_name} - Classes</p>
                </>
              )}
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              
              {!selectedTeacher && (
                <div>
                  <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Select a Teacher</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.isArray(selectedSubject.teachers) && selectedSubject.teachers.length > 0 ? selectedSubject.teachers.map((t) => (
                      <div 
                        key={t.id} 
                        onClick={() => setSelectedTeacher(t)} 
                        className="flex items-center gap-3 p-4 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded-xl cursor-pointer transition-all group"
                      >
                        <div className="w-12 h-12 rounded-full bg-teal-200 text-teal-700 flex items-center justify-center font-bold text-xl group-hover:bg-teal-600 group-hover:text-white transition-colors">{t.name.charAt(0)}</div>
                        <div>
                          <span className="font-bold text-slate-800 block group-hover:text-teal-700">{t.name}</span>
                          <span className="text-xs text-slate-500">View Classes &rarr;</span>
                        </div>
                      </div>
                    )) : <p className="text-slate-400 col-span-full text-center py-8">No teachers assigned to this subject yet. Add teachers from Manage Users.</p>}
                  </div>
                </div>
              )}

              {selectedTeacher && (
                <div>
                  <div className="flex justify-between items-center border-b pb-2 mb-4">
                    <h3 className="text-lg font-bold text-slate-800">Class Schedule for {selectedTeacher.name}</h3>
                    {!showAddForm && (
                      <button 
                        onClick={() => openAddClassForTeacher(selectedSubject, selectedTeacher)}
                        className="text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 px-4 py-1.5 rounded-lg shadow-sm transition-colors"
                      >
                        + Add Schedule
                      </button>
                    )}
                  </div>

                  {/* මෙන්න මේකයි අලුතින් ආපු Form එක - දැන් එයා Class ලිස්ට් එකට උඩින් */}
                  {showAddForm && (
                    <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <h4 className="font-bold text-slate-800 mb-3">{isEditingClass ? 'Edit Schedule' : 'Add New Schedule'}</h4>
                      <form onSubmit={handleSubmitClass} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Grade</label>
                          <input required type="text" placeholder="e.g. Grade 10" value={classFormData.grade} onChange={e => setClassFormData({...classFormData, grade: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none text-black bg-white" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Weekday</label>
                            <select required value={classFormData.class_date} onChange={e => setClassFormData({...classFormData, class_date: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none text-black bg-white">
                              <option value="">Select Day</option>
                              {weekdays.map(day => (
                                <option key={day.value} value={day.value}>{day.label}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Zoom Link</label>
                            <input type="url" placeholder="https://zoom.us/..." value={classFormData.zoom_link} onChange={e => setClassFormData({...classFormData, zoom_link: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none text-black bg-white" />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                            <input required type="time" value={classFormData.start_time} onChange={e => setClassFormData({...classFormData, start_time: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none text-black bg-white" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                            <input required type="time" value={classFormData.end_time} onChange={e => setClassFormData({...classFormData, end_time: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none text-black bg-white" />
                          </div>
                        </div>
                        
                        <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => { setShowAddForm(false); resetClassForm(); }} className="flex-1 py-2 text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg font-medium text-sm">Cancel</button>
                          <button type="submit" disabled={loading} className="flex-1 py-2 text-white bg-teal-600 hover:bg-teal-700 rounded-lg font-medium text-sm">{loading ? 'Saving...' : (isEditingClass ? 'Update' : 'Save')}</button>
                        </div>
                      </form>
                    </div>
                  )}
                  
                  {getTeacherClasses().length > 0 ? (
                    <div className="space-y-3">
                      {getTeacherClasses().map((cls) => (
                        <div key={cls.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-slate-100 rounded-xl hover:shadow-sm transition-shadow bg-white">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded text-xs">{cls.grade}</span>
                              <span className="font-semibold text-slate-800">{cls.class_date}</span>
                            </div>
                          </div>
                          <div className="mt-2 md:mt-0 flex items-center gap-3">
                            <div className="text-sm font-medium text-slate-600 bg-slate-50 px-3 py-1 rounded-md">
                              {cls.start_time.slice(0,5)} - {cls.end_time.slice(0,5)}
                            </div>
                            
                            <div className="flex items-center gap-1 border-l border-slate-200 pl-2 ml-1">
                              <button onClick={() => openEditClassModal(cls)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                                ✏️
                              </button>
                              <button onClick={() => openDeleteModal(cls.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                🗑️
                              </button>
                            </div>

                            {cls.zoom_link && (
                              <a href={cls.zoom_link} target="_blank" rel="noreferrer" className="text-sm font-bold text-white bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded-lg shadow-sm ml-2">Join Zoom</a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <p className="text-slate-400">No classes scheduled for this teacher yet.</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Confirmation Modal */}
      {isDeleteModalOpen && classToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <span className="text-4xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Delete Class?</h2>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to delete this class schedule? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 px-4 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl font-medium transition-colors">Cancel</button>
              <button onClick={confirmDeleteClass} disabled={loading} className="flex-1 px-4 py-2.5 text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-medium shadow-sm transition-colors disabled:opacity-50">
                {loading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}