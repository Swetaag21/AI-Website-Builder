import { createSlice } from "@reduxjs/toolkit";

const userSlice=createSlice({
    name:"user",
    initialState:{
        userData:null
    },
    reducers:{
        updateCredits:(state, {payload})=>{
            if (state.userData && state.userData._id === payload.userId && Number.isFinite(payload.credits)) {
                state.userData.credits = payload.credits
            }
        },
        setUserData:(state,action)=>{
          state.userData=action.payload
        }
    }

})

export const {setUserData,updateCredits}=userSlice.actions
export default userSlice.reducer