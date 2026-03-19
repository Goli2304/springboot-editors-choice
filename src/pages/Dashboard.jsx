import { useAuth } from '../context/AuthContext';
import TopNavBar from '../components/TopNavBar';
import LeftSidebar from '../components/LeftSidebar';
import CenterFeed from '../components/CenterFeed';
import RightSidebar from '../components/RightSidebar';

export default function Dashboard() {
    const { user } = useAuth(); // Contains { name, role, email }

    return (
        <div className="min-h-screen bg-theme-bg text-theme-text font-inter transition-colors duration-300">
            <TopNavBar />

            {/* 3 Column Layout */}
            <main className="max-w-[1400px] mx-auto px-4 pt-24 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* Left Sidebar - Profile & Stats (1 Column) */}
                    <div className="hidden lg:block lg:col-span-1 self-start">
                        <LeftSidebar user={user} />
                    </div>

                    {/* Center Feed - Posts & Activity (2 Columns) */}
                    <div className="lg:col-span-2 space-y-6">
                        <CenterFeed user={user} />
                    </div>

                    {/* Right Sidebar - Discovery Panel (1 Column) */}
                    <div className="hidden lg:block lg:col-span-1 self-start">
                        <RightSidebar />
                    </div>

                </div>
            </main>
        </div>
    );
}
