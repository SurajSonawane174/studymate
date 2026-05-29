import React, { useState } from 'react';
import ChitChat from './ChatDashboard'; // Adjust the import path if ChitChat is in a different folder

const TestChatRoom = () => {
    // Mock users matching your ChitChat.jsx availableUsers array
    const user1 = { mis: "111111111", name: "Team Member A" };
    const user2 = { mis: "222222222", name: "Project Guide" };

    const [activeUser, setActiveUser] = useState(user1);

    return (
        <div className="min-h-screen bg-[#f4f4f0] p-8 font-mono">
            
            <div className="max-w-7xl mx-auto mb-8">
                {/* User Switcher Control Panel */}
                <div className="flex items-center gap-6 p-5 border-4 border-black bg-yellow-300 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <h1 className="text-xl font-black tracking-tighter uppercase">Testing Mode:</h1>
                    
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setActiveUser(user1)}
                            className={`px-6 py-3 border-4 border-black font-bold uppercase transition-all ${
                                activeUser.mis === user1.mis 
                                ? 'bg-black text-white shadow-none translate-y-[4px] translate-x-[4px]' 
                                : 'bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-100'
                            }`}
                        >
                            Log in as {user1.name}
                        </button>
                        
                        <button 
                            onClick={() => setActiveUser(user2)}
                            className={`px-6 py-3 border-4 border-black font-bold uppercase transition-all ${
                                activeUser.mis === user2.mis 
                                ? 'bg-black text-white shadow-none translate-y-[4px] translate-x-[4px]' 
                                : 'bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-100'
                            }`}
                        >
                            Log in as {user2.name}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mount the actual Chat Component */}
            <ChitChat currentUser={activeUser} />
            
        </div>
    );
};

export default TestChatRoom;