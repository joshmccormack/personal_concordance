import React from 'react';
import UserTopics from '../components/UserTopics';
import { useParams } from 'react-router-dom';

const UserTaxonomy = () => {
  const { userId } = useParams();
  
  return (
    <div className="page-container">
      <h1>{userId ? 'User Taxonomy' : 'My Taxonomy'}</h1>
      <UserTopics />
    </div>
  );
};

export default UserTaxonomy;