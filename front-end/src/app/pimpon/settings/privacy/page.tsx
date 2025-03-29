'use client';
import { Card } from '@/components/shared/Card';
import ConfirmationModal from '@/components/shared/ConfirmationModal';
import React, { useState, useEffect } from 'react';

function PrivacyPage() {
  // Sample fake data for blocked users
  const fakeBlockedUsers = [
    {
      id: '1',
      username: 'JohnDoe42',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      id: '2',
      username: 'PingPongMaster',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      id: '3',
      username: 'GameKing99',
      avatar: 'https://randomuser.me/api/portraits/men/67.jpg'
    },
    {
      id: '4',
      username: 'TableTennisQueen',
      avatar: 'https://randomuser.me/api/portraits/women/21.jpg'
    },
    {
      id: '5',
      username: 'SmashPlayer2023',
      avatar: 'https://randomuser.me/api/portraits/men/11.jpg'
    }
  ];

  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    // Simulate API fetch with fake data
    const fetchBlockedUsers = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Use fake data instead of API call
        setBlockedUsers(fakeBlockedUsers);
      } catch (error) {
        console.error('Error fetching blocked users:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBlockedUsers();
  }, []);

  const unblockUser = async (userId: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Remove user from blocked list
      setBlockedUsers(blockedUsers.filter(user => user.id !== userId));
      // You could add a toast notification here
    } catch (error) {
      console.error('Error unblocking user:', error);
    }
  };

  const deleteAccount = async () => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Redirect to logout or home page
      alert('Account deleted successfully');
      window.location.href = '/';
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  return (
    <div className="flex overflow-hidden flex-col flex-1 shrink justify-center px-16 py-16 text-4xl basis-0 max-md:px-5 max-md:max-w-full">
      <div className="flex shrink flex-col h-[68vh] w-full md:flex-row gap-8">
        {/* Blocked Users Section */}
        <Card className="md:w-1/2 flex flex-col">
          <div className="bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)] shadow-md p-6 h-full">
            <h2 className="text-2xl font-bold mb-6 text-gray">Blocked Users</h2>
            
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin h-12 w-12 border-t-2 border-b-2 border-blue"></div>
              </div>
            ) : blockedUsers.length > 0 ? (
              <div className="space-y-4 overflow-y-auto max-h-[500px]">
                {blockedUsers.map((user) => (
                  <Card top key={user.id} className="flex items-center justify-between p-3 border hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray overflow-hidden mr-4">
                        {user.avatar && (
                          <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <span className="text-lg font-medium">{user.username}</span>
                    </div>
                    <button
                      onClick={() => unblockUser(user.id)}
                      className="px-4 py-2 bg-blue text-white text-sm hover:bg-blue-600 transition-colors"
                    >
                      Unblock
                    </button>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                <p className="text-xl">No blocked users</p>
              </div>
            )}
          </div>
        </Card>

        {/* Account Deletion Section */}
        <Card className="md:w-1/2 flex flex-col">
          <div className="bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)] shadow-md p-6 h-full">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Account</h2>
            <div className="flex flex-col items-start">
              <p className="text-base text-gray-600 mb-6">
                Deleting your account will permanently remove all your data, games, friendships, and other information. This action cannot be undone.
              </p>
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-6 py-3 bg-red-600 text-white text-base font-medium hover:bg-red-700 transition-colors"
              >
                Delete Account
              </button>

              {/* Using the ConfirmationModal component */}
              <ConfirmationModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={() => {
                  deleteAccount();
                  setShowDeleteConfirm(false);
                }}
                title="Delete Account"
                message="Are you sure you want to delete your account? This action cannot be undone."
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default PrivacyPage;