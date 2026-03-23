import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'sociall-linc',
  location: 'us-east4'
};

export const getUserProfileRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'getUserProfile', inputVars);
}
getUserProfileRef.operationName = 'getUserProfile';

export function getUserProfile(dcOrVars, vars) {
  return executeQuery(getUserProfileRef(dcOrVars, vars));
}

export const getMyPostsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'getMyPosts');
}
getMyPostsRef.operationName = 'getMyPosts';

export function getMyPosts(dc) {
  return executeQuery(getMyPostsRef(dc));
}

export const createPostRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'createPost', inputVars);
}
createPostRef.operationName = 'createPost';

export function createPost(dcOrVars, vars) {
  return executeMutation(createPostRef(dcOrVars, vars));
}

export const sendConnectionRequestRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'sendConnectionRequest', inputVars);
}
sendConnectionRequestRef.operationName = 'sendConnectionRequest';

export function sendConnectionRequest(dcOrVars, vars) {
  return executeMutation(sendConnectionRequestRef(dcOrVars, vars));
}

