import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

// --- Types ---

type UserRole = "ADMIN" | "COACH" | "MEMBER";

type ViewState = 
  | "DASHBOARD" 
  | "FACILITIES" 
  | "CLASSES" 
  | "MEMBERS" 
  | "MEMBER_DETAIL" 
  | "COACHES" 
  | "FINANCIALS" 
  | "SETTINGS";

interface Facility {
  id: number;
  name: string;
  type: "DOJO" | "COURT" | "GYM" | "POOL" | "STUDIO";
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
  nextBooking?: string;
}

interface Member {
  id: number;
  name: string;
  type: "Martial Arts" | "Tennis" | "Fitness" | "Swimming";
  level: string; // Belt or Level
  age: number;
  phone: string;
  status: "active" | "overdue" | "inactive";
  balance: number;
  img: string;
  sessionsCompleted: number;
  lastAttendance: string;
  assignedCoachId?: number;
  nextPaymentDate: string;
}

interface Coach {
  id: number;
  name: string;
  specialty: string;
  activeClients: number;
  img: string;
  rating: number;
}

interface ClassSession {
  id: number;
  name: string;
  facilityId: number;
  coachId: number;
  time: string;
  duration: string;
  enrolled: number;
  capacity: number;
  type: string;
}

// --- Mock Data ---

const MOCK_FACILITIES: Facility[] = [
  { id: 1, name: "Main Dojo", type: "DOJO", status: "OCCUPIED", nextBooking: "11:00 AM - Kids BJJ" },
  { id: 2, name: "Tennis Court 1", type: "COURT", status: "AVAILABLE", nextBooking: "2:00 PM - Private Lesson" },
  { id: 3, name: "Tennis Court 2", type: "COURT", status: "MAINTENANCE" },
  { id: 4, name: "Yoga Studio", type: "STUDIO", status: "AVAILABLE", nextBooking: "5:30 PM - Vinyasa Flow" },
  { id: 5, name: "Olympic Pool", type: "POOL", status: "OCCUPIED", nextBooking: "12:00 PM - Lap Swim" },
];

const MOCK_COACHES: Coach[] = [
  { id: 1, name: "Greg Jackson", specialty: "MMA & Karate", activeClients: 31, rating: 4.9, img: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&q=80" },
  { id: 2, name: "Sarah Connor", specialty: "Tennis Pro", activeClients: 15, rating: 4.8, img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80" },
  { id: 3, name: "Ip Man", specialty: "Wing Chun", activeClients: 42, rating: 5.0, img: "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=100&q=80" },
];

const MOCK_MEMBERS: Member[] = [
  { id: 1, name: "Sarah Naser", type: "Martial Arts", level: "Gray Belt", age: 12, phone: "0788412341", status: "active", balance: 0, img: "https://images.unsplash.com/photo-1601620925983-4a11c0f0d90d?auto=format&fit=crop&w=200&q=80", sessionsCompleted: 31, lastAttendance: 'Present', assignedCoachId: 1, nextPaymentDate: "2023-11-01" },
  { id: 2, name: "Ahmad Sami", type: "Martial Arts", level: "White Belt", age: 10, phone: "0799999999", status: "overdue", balance: -15, img: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80", sessionsCompleted: 12, lastAttendance: 'Absent', assignedCoachId: 1, nextPaymentDate: "2023-10-25" },
  { id: 3, name: "John Doe", type: "Tennis", level: "Intermediate", age: 28, phone: "0777123456", status: "active", balance: 0, img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", sessionsCompleted: 8, lastAttendance: 'Present', assignedCoachId: 2, nextPaymentDate: "2023-11-05" },
  { id: 4, name: "Lana Rose", type: "Fitness", level: "Beginner", age: 24, phone: "0791231234", status: "active", balance: 0, img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80", sessionsCompleted: 60, lastAttendance: 'Present', assignedCoachId: 3, nextPaymentDate: "2023-11-10" },
];

const MOCK_CLASSES: ClassSession[] = [
  { id: 1, name: "Kids Jiu Jitsu", facilityId: 1, coachId: 1, time: "10:00 AM", duration: "1h", enrolled: 12, capacity: 20, type: "Martial Arts" },
  { id: 2, name: "Adult MMA", facilityId: 1, coachId: 1, time: "06:00 PM", duration: "1.5h", enrolled: 18, capacity: 25, type: "Martial Arts" },
  { id: 3, name: "Tennis Clinic", facilityId: 2, coachId: 2, time: "09:00 AM", duration: "1h", enrolled: 4, capacity: 6, type: "Tennis" },
  { id: 4, name: "Morning Yoga", facilityId: 4, coachId: 3, time: "07:00 AM", duration: "1h", enrolled: 15, capacity: 15, type: "Fitness" },
];

// --- Components ---

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    active: "bg-green-100 text-green-800",
    AVAILABLE: "bg-green-100 text-green-800",
    overdue: "bg-red-100 text-red-800",
    OCCUPIED: "bg-red-100 text-red-800",
    inactive: "bg-gray-100 text-gray-800",
    MAINTENANCE: "bg-yellow-100 text-yellow-800",
  };
  const key = status as keyof typeof styles;
  return (
    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[key] || "bg-gray-100 text-gray-800"}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

const Card = ({ children, className = "" }: { children?: React.ReactNode; className?: string; key?: any }) => (
  <div className={`bg-white overflow-hidden shadow rounded-lg border border-gray-100 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "" }: any) => {
  const baseStyle = "inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "border-transparent text-white bg-orange-500 hover:bg-orange-600 focus:ring-orange-500",
    secondary: "border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-orange-500",
    danger: "border-transparent text-white bg-red-600 hover:bg-red-700 focus:ring-red-500",
  };
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`}>
      {children}
    </button>
  );
};

// --- App Structure ---

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>("DASHBOARD");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("ADMIN");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Filter logic based on role
  const visibleMembers = userRole === "COACH" 
    ? MOCK_MEMBERS.filter(m => m.assignedCoachId === 1) // Assuming current user is Coach ID 1
    : MOCK_MEMBERS;

  const visibleClasses = userRole === "COACH"
    ? MOCK_CLASSES.filter(c => c.coachId === 1)
    : MOCK_CLASSES;

  const navigateToMember = (member: Member) => {
    setSelectedMember(member);
    setCurrentView("MEMBER_DETAIL");
  };

  const SidebarItem = ({ view, icon, label }: { view: ViewState; icon: string; label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
        currentView === view
          ? "bg-orange-50 text-orange-600 border-r-4 border-orange-500"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <i className={`fas ${icon} w-5 text-center`}></i>
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans text-gray-900">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center space-x-2">
           <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
             <i className="fas fa-dumbbell"></i>
           </div>
           <span className="font-bold text-lg text-gray-800">SportSys</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600">
          <i className={`fas ${isMobileMenuOpen ? "fa-times" : "fa-bars"} text-xl`}></i>
        </button>
      </div>

      {/* Sidebar Navigation (Desktop) */}
      <div className={`
        fixed inset-y-0 left-0 z-10 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen overflow-y-auto
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="p-6 flex items-center justify-center border-b border-gray-100">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white text-xl mr-3 shadow-lg shadow-orange-200">
            <i className="fas fa-dumbbell"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">SportSys</h1>
        </div>

        {/* Role Switcher for Demo */}
        <div className="px-4 py-4">
          <div className="bg-gray-100 rounded-lg p-1 flex">
            {(["ADMIN", "COACH"] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => setUserRole(role)}
                className={`flex-1 text-xs font-semibold py-1.5 rounded-md transition-all ${
                  userRole === role ? "bg-white text-orange-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-2">Main</div>
          <SidebarItem view="DASHBOARD" icon="fa-chart-pie" label="Dashboard" />
          <SidebarItem view="FACILITIES" icon="fa-building" label="Facilities" />
          <SidebarItem view="CLASSES" icon="fa-calendar-alt" label="Classes & Schedule" />
          
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-6">Management</div>
          <SidebarItem view="MEMBERS" icon="fa-users" label="Members" />
          {userRole === "ADMIN" && <SidebarItem view="COACHES" icon="fa-user-tie" label="Coaches" />}
          {userRole === "ADMIN" && <SidebarItem view="FINANCIALS" icon="fa-wallet" label="Financials" />}
          
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-4 mt-6">System</div>
          <SidebarItem view="SETTINGS" icon="fa-cog" label="Settings" />
        </nav>
        
        <div className="p-4 border-t mt-auto">
          <div className="flex items-center space-x-3 px-2">
            <img src={userRole === 'ADMIN' ? "https://ui-avatars.com/api/?name=Admin+User&background=random" : MOCK_COACHES[0].img} className="w-8 h-8 rounded-full" alt="User" />
            <div>
              <p className="text-sm font-medium text-gray-700">{userRole === 'ADMIN' ? 'Admin User' : 'Greg Jackson'}</p>
              <p className="text-xs text-gray-500">{userRole === 'ADMIN' ? 'Facility Owner' : 'Head Coach'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        
        {/* VIEW: DASHBOARD */}
        {currentView === "DASHBOARD" && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <header className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
              <p className="text-gray-500">Welcome back, here's what's happening at your facility today.</p>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Active Members", value: "1,340", sub: "+30 this week", icon: "fa-users", color: "blue" },
                { label: "Running Classes", value: "23", sub: "Today", icon: "fa-running", color: "orange" },
                { label: "Attendance Rate", value: "85%", sub: "+5% vs last week", icon: "fa-clipboard-check", color: "green" },
                { label: "Monthly Revenue", value: "$45.2k", sub: "Target: $50k", icon: "fa-dollar-sign", color: "purple" },
              ].map((stat, i) => (
                <Card key={i} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-full bg-${stat.color}-100 flex items-center justify-center text-${stat.color}-600`}>
                      <i className={`fas ${stat.icon} text-xl`}></i>
                    </div>
                    {stat.sub.includes('+') ? (
                       <span className="text-green-600 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">{stat.sub}</span>
                    ) : (
                       <span className="text-gray-500 text-sm">{stat.sub}</span>
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Upcoming Classes */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-900">Today's Schedule</h3>
                  <button className="text-orange-600 text-sm font-medium hover:text-orange-700">View Full Calendar</button>
                </div>
                <Card className="divide-y divide-gray-100">
                  {visibleClasses.map((session) => (
                    <div key={session.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0 w-16 text-center">
                          <div className="text-sm font-bold text-gray-900">{session.time}</div>
                          <div className="text-xs text-gray-500">{session.duration}</div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{session.name}</h4>
                          <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
                             <span className="flex items-center"><i className="fas fa-map-marker-alt mr-1"></i> {MOCK_FACILITIES.find(f => f.id === session.facilityId)?.name}</span>
                             <span className="flex items-center"><i className="fas fa-user mr-1"></i> {MOCK_COACHES.find(c => c.id === session.coachId)?.name}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="hidden sm:block text-right">
                          <div className="text-sm font-medium text-gray-900">{session.enrolled} / {session.capacity}</div>
                          <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                            <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${(session.enrolled / session.capacity) * 100}%` }}></div>
                          </div>
                        </div>
                        <button className="p-2 text-gray-400 hover:text-orange-500">
                          <i className="fas fa-ellipsis-v"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </Card>
              </div>

              {/* Facility Status */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900">Facility Status</h3>
                <Card className="p-4 space-y-4">
                  {MOCK_FACILITIES.slice(0, 4).map((facility) => (
                    <div key={facility.id} className="flex items-center justify-between p-2 rounded-lg border border-gray-100">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${facility.status === 'AVAILABLE' ? 'bg-green-500' : facility.status === 'OCCUPIED' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{facility.name}</div>
                          <div className="text-xs text-gray-500">{facility.status}</div>
                        </div>
                      </div>
                      {facility.type === "DOJO" && <i className="fas fa-yin-yang text-gray-300"></i>}
                      {facility.type === "COURT" && <i className="fas fa-baseball-ball text-gray-300"></i>}
                      {facility.type === "POOL" && <i className="fas fa-swimming-pool text-gray-300"></i>}
                      {facility.type === "STUDIO" && <i className="fas fa-spa text-gray-300"></i>}
                    </div>
                  ))}
                  <button 
                    onClick={() => setCurrentView("FACILITIES")}
                    className="w-full mt-2 text-center text-sm text-orange-600 font-medium py-2 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    Manage All Facilities
                  </button>
                </Card>

                {/* Quick Actions */}
                 <div className="grid grid-cols-2 gap-3">
                    <button className="p-4 bg-orange-600 text-white rounded-lg shadow-sm hover:bg-orange-700 transition-colors flex flex-col items-center justify-center space-y-2">
                       <i className="fas fa-user-plus text-xl"></i>
                       <span className="text-xs font-semibold">New Member</span>
                    </button>
                    <button className="p-4 bg-white text-gray-700 border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex flex-col items-center justify-center space-y-2">
                       <i className="fas fa-clipboard-list text-xl text-orange-500"></i>
                       <span className="text-xs font-semibold">Attendance</span>
                    </button>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: FACILITIES */}
        {currentView === "FACILITIES" && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Facilities</h2>
                <p className="text-gray-500">Manage courts, rooms, and equipment status.</p>
              </div>
              <Button onClick={() => {}} className="mt-4 sm:mt-0">
                <i className="fas fa-plus mr-2"></i> Add Facility
              </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_FACILITIES.map((facility) => (
                <Card key={facility.id} className="relative group">
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                    facility.status === 'AVAILABLE' ? 'bg-green-500' : facility.status === 'OCCUPIED' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                  <div className="p-6 pl-8">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{facility.type}</span>
                        <h3 className="text-xl font-bold text-gray-900 mt-1">{facility.name}</h3>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                        <i className={`fas fa-${facility.type === 'DOJO' ? 'yin-yang' : facility.type === 'COURT' ? 'table-tennis' : facility.type === 'POOL' ? 'swimming-pool' : 'spa'} text-xl`}></i>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Status</span>
                        <StatusBadge status={facility.status} />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                         <span className="text-gray-500">Next Booking</span>
                         <span className="text-gray-900 font-medium text-right">{facility.nextBooking || 'No upcoming bookings'}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 flex space-x-2">
                       <button className="flex-1 text-sm bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 rounded-md font-medium transition-colors">View Calendar</button>
                       <button className="flex-1 text-sm bg-orange-50 hover:bg-orange-100 text-orange-700 py-2 rounded-md font-medium transition-colors">Quick Book</button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: MEMBERS */}
        {currentView === "MEMBERS" && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Members</h2>
                <p className="text-gray-500">Active students and facility members directory.</p>
              </div>
              <div className="flex space-x-2 mt-4 sm:mt-0">
                 <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Search members..." 
                      className="pl-10 pr-4 py-2 border rounded-md text-sm text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none w-64"
                    />
                    <i className="fas fa-search absolute left-3 top-2.5 text-gray-400"></i>
                 </div>
                 <Button>
                   <i className="fas fa-user-plus mr-2"></i> Add Member
                 </Button>
              </div>
            </header>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type / Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coach</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {visibleMembers.map((member) => (
                      <tr key={member.id} onClick={() => navigateToMember(member)} className="hover:bg-orange-50 cursor-pointer transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <img className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm" src={member.img} alt="" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{member.name}</div>
                              <div className="text-xs text-gray-500">{member.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{member.type}</div>
                          <div className="text-xs text-gray-500">{member.level}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={member.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                             <div className="w-16 bg-gray-200 rounded-full h-1.5">
                               <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '80%' }}></div>
                             </div>
                             <span className="text-xs">80%</span>
                          </div>
                          <div className="text-xs mt-1">Last: {member.lastAttendance}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                           {MOCK_COACHES.find(c => c.id === member.assignedCoachId)?.name || 'Unassigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button className="text-orange-600 hover:text-orange-900">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* VIEW: MEMBER DETAIL */}
        {currentView === "MEMBER_DETAIL" && selectedMember && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <button onClick={() => setCurrentView("MEMBERS")} className="text-gray-500 hover:text-gray-900 mb-4 flex items-center">
              <i className="fas fa-arrow-left mr-2"></i> Back to Members
            </button>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profile Card */}
              <div className="space-y-6">
                <Card className="p-8 text-center">
                  <div className="relative inline-block">
                    <img src={selectedMember.img} alt={selectedMember.name} className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-lg" />
                    <div className="absolute bottom-1 right-1 bg-green-500 w-6 h-6 rounded-full border-4 border-white"></div>
                  </div>
                  <h2 className="mt-4 text-2xl font-bold text-gray-900">{selectedMember.name}</h2>
                  <p className="text-orange-600 font-medium">{selectedMember.level} • {selectedMember.type}</p>
                  
                  <div className="mt-6 flex justify-center space-x-4">
                     <button className="p-2 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"><i className="fas fa-comment-alt"></i></button>
                     <button className="p-2 rounded-full bg-green-50 text-green-600 hover:bg-green-100 transition-colors"><i className="fas fa-phone"></i></button>
                     <button className="p-2 rounded-full bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"><i className="fas fa-envelope"></i></button>
                  </div>

                  <div className="mt-8 border-t pt-6 grid grid-cols-2 gap-4">
                     <div className="text-center">
                        <span className="block text-2xl font-bold text-gray-900">{selectedMember.sessionsCompleted}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-wide">Sessions</span>
                     </div>
                     <div className="text-center border-l">
                        <span className="block text-2xl font-bold text-gray-900">{selectedMember.age}</span>
                        <span className="text-xs text-gray-500 uppercase tracking-wide">Age</span>
                     </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Contact Info</h3>
                  <div className="space-y-4">
                     <div className="flex items-center text-sm">
                        <i className="fas fa-phone w-6 text-gray-400"></i>
                        <span className="text-gray-600">{selectedMember.phone}</span>
                     </div>
                     <div className="flex items-center text-sm">
                        <i className="fas fa-envelope w-6 text-gray-400"></i>
                        <span className="text-gray-600">email@example.com</span>
                     </div>
                     <div className="flex items-center text-sm">
                        <i className="fas fa-map-marker-alt w-6 text-gray-400"></i>
                        <span className="text-gray-600">Amman - Khalda</span>
                     </div>
                  </div>
                </Card>
              </div>

              {/* Detail Tabs */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6">
                   <h3 className="text-lg font-bold text-gray-900 mb-6">Active Subscriptions</h3>
                   <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                         <div className="w-10 h-10 bg-orange-200 text-orange-700 rounded-lg flex items-center justify-center">
                           <i className="fas fa-certificate"></i>
                         </div>
                         <div>
                            <h4 className="font-bold text-gray-900">Standard {selectedMember.type} Membership</h4>
                            <p className="text-sm text-gray-500">Renews on {selectedMember.nextPaymentDate}</p>
                         </div>
                      </div>
                      <span className="font-bold text-gray-900">$120/mo</span>
                   </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="p-6">
                    <h3 className="font-bold text-gray-900 mb-4">Progress</h3>
                    <div className="space-y-4">
                       <div>
                          <div className="flex justify-between text-sm mb-1">
                             <span>Attendance</span>
                             <span className="font-medium text-gray-900">85%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                             <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                          </div>
                       </div>
                       <div>
                          <div className="flex justify-between text-sm mb-1">
                             <span>Skill Mastery</span>
                             <span className="font-medium text-gray-900">60%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                             <div className="bg-blue-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                          </div>
                       </div>
                       <div>
                          <div className="flex justify-between text-sm mb-1">
                             <span>Belt Progress</span>
                             <span className="font-medium text-gray-900">40%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                             <div className="bg-purple-500 h-2 rounded-full" style={{ width: '40%' }}></div>
                          </div>
                       </div>
                    </div>
                  </Card>

                  <Card className="p-6">
                     <h3 className="font-bold text-gray-900 mb-4">Recent Activity</h3>
                     <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                           <div className="w-2 h-2 mt-2 bg-green-500 rounded-full"></div>
                           <div>
                              <p className="text-sm text-gray-900 font-medium">Attended Jiu Jitsu Class</p>
                              <p className="text-xs text-gray-500">Yesterday at 5:00 PM</p>
                           </div>
                        </div>
                        <div className="flex items-start space-x-3">
                           <div className="w-2 h-2 mt-2 bg-blue-500 rounded-full"></div>
                           <div>
                              <p className="text-sm text-gray-900 font-medium">Payment Received</p>
                              <p className="text-xs text-gray-500">Oct 24, 2023</p>
                           </div>
                        </div>
                        <div className="flex items-start space-x-3">
                           <div className="w-2 h-2 mt-2 bg-yellow-500 rounded-full"></div>
                           <div>
                              <p className="text-sm text-gray-900 font-medium">Belt Test: Passed</p>
                              <p className="text-xs text-gray-500">Oct 15, 2023</p>
                           </div>
                        </div>
                     </div>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        )}

         {/* VIEW: COACHES (Admin Only) */}
         {currentView === "COACHES" && (
          <div className="space-y-6 max-w-7xl mx-auto">
             <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Coaches</h2>
                <p className="text-gray-500">Manage your staff and their assignments.</p>
              </div>
              <Button>Add Coach</Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {MOCK_COACHES.map(coach => (
                  <Card key={coach.id} className="p-6 flex flex-col items-center text-center">
                     <img src={coach.img} className="w-24 h-24 rounded-full object-cover mb-4" alt={coach.name} />
                     <h3 className="text-xl font-bold text-gray-900">{coach.name}</h3>
                     <p className="text-sm text-orange-600 font-medium mb-4">{coach.specialty}</p>
                     
                     <div className="w-full grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-gray-50 p-2 rounded-lg">
                           <span className="block font-bold text-lg text-gray-900">{coach.activeClients}</span>
                           <span className="text-xs text-gray-500">Clients</span>
                        </div>
                        <div className="bg-gray-50 p-2 rounded-lg">
                           <span className="block font-bold text-lg text-gray-900">{coach.rating}</span>
                           <span className="text-xs text-gray-500">Rating</span>
                        </div>
                     </div>
                     
                     <div className="w-full flex space-x-2">
                        <Button variant="secondary" className="flex-1 justify-center">Profile</Button>
                        <Button className="flex-1 justify-center">Message</Button>
                     </div>
                  </Card>
               ))}
            </div>
          </div>
         )}
        
        {/* Placeholder for other views */}
        {currentView === "CLASSES" && (
            <div className="text-center py-20">
                <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-calendar-alt text-3xl text-orange-500"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Class Schedule</h3>
                <p className="text-gray-500 mt-2">Full calendar management coming soon.</p>
            </div>
        )}
         {currentView === "FINANCIALS" && (
            <div className="text-center py-20">
                <div className="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-wallet text-3xl text-green-500"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Financial Reports</h3>
                <p className="text-gray-500 mt-2">Revenue analytics coming soon.</p>
            </div>
        )}
         {currentView === "SETTINGS" && (
            <div className="text-center py-20">
                <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-cog text-3xl text-gray-500"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900">System Settings</h3>
                <p className="text-gray-500 mt-2">Configuration options coming soon.</p>
            </div>
        )}

      </main>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);